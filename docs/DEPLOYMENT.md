# Развёртывание сайта «Советский пластик»

Для запуска сайта, API и PostgreSQL в контейнерах используйте [инструкцию Docker Compose](DOCKER-DEPLOYMENT.md). Ниже описана установка через systemd.

Руководство для специалиста, который публикует сайт на существующем домене. Пример рассчитан на Linux с Nginx, одним процессом Node.js и PostgreSQL на том же сервере. Домен `example.ru` и пути в командах замените на фактические.

## 1. Получить файлы и параметры

| Файл | Назначение |
| --- | --- |
| `karbolit-release-code.zip` | Исходники сайта и API, шаблон настроек и это руководство |
| `carbol-release-latest.backup` | Свежий архив рабочей PostgreSQL 18 в формате Custom со вложениями и отметками коллекций. Используйте его для нового развёртывания |

Архив базы содержит данные сайта. Храните его в закрытом каталоге вне корня Nginx. Пароль роли PostgreSQL создаётся на сервере. Пароль приложения для SMTP и доступ администратора сайта передаются по защищённому каналу отдельно.

## 2. Восстановить базу и файлы

1. Подготовьте PostgreSQL 18 и Node.js 22 LTS. Порты базы `5432` и API `3001` оставьте доступны только локально. Разрешите входящий трафик на `80/443` и исходящий SMTP на `465`, если используется Яндекс Почта.
2. Создайте пустую базу `carbol`. Восстановите архив через `pg_restore`. Пример предполагает локальный административный доступ `sudo -u postgres`.

   ```bash
   sudo -u postgres createdb carbol
   sudo -u postgres pg_restore --dbname=carbol --no-owner --no-acl \
     --single-transaction --exit-on-error < carbol-release-latest.backup
   ```

3. Проверьте таблицы `figure`, `photo`, `info`, `users`, `banner`, `material_asset`, `material_asset_chunk`, `user_avatar`, `user_collection_flag` и `catalog_settings`. Их структура и данные уже входят в архив. Проверьте, что `info.visible` и `users.is_blocked` существуют, а `figure.kind_id` допускает NULL.
4. На новой и существующей базе примените миграцию авторизации из корня проекта.

   ```bash
   sudo -u postgres psql -d carbol -X -v ON_ERROR_STOP=1 --single-transaction -f database/migrations/001-auth-state.sql
   ```

   Создайте роль приложения, например `karbolit_app`, с `LOGIN` и отдельным паролем. В `psql` команда `\password karbolit_app` запрашивает пароль интерактивно. Выдайте права в базе `carbol`. При обновлении используйте имя существующей роли.

   ```sql
   GRANT CONNECT ON DATABASE carbol TO karbolit_app;
   GRANT USAGE ON SCHEMA public TO karbolit_app;
   GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO karbolit_app;
   GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO karbolit_app;
   ```

5. Проверьте, какие администраторы и тестовые аккаунты пришли из исходной базы, согласуйте учётные записи для публикации.

## 3. Собрать сайт и запустить API

Распакуйте `karbolit-release-code.zip`, например в `/srv/karbolit/app`. Из корня проекта выполните `npm ci` и `npm run build`. Разместите содержимое `dist/` в `/var/www/karbolit`. Сборка `npm run build:pages` предназначена для демонстрации на GitHub Pages.

Возьмите `wserver/.env.example` за основу закрытого `/etc/karbolit/production.env`. Файл должен читаться пользователем API. Заполните значения `DB_PASSWORD` и `SMTP_PASS` реальными паролями.

```dotenv
APP_ORIGIN=https://example.ru
AUTH_PORT=3001
APP_SHELL_PATH=/var/www/karbolit/index.html
COOKIE_SECURE=true
TRUST_LOCAL_PROXY=true

DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=carbol
DB_USER=karbolit_app
DB_PASSWORD=

SMTP_HOST=smtp.yandex.ru
SMTP_PORT=465
SMTP_USER=your-mailbox@yandex.ru
SMTP_FROM=your-mailbox@yandex.ru
SMTP_PASS=

MAX_MATERIAL_FILE_MB=1024
```

В `APP_ORIGIN` используйте итоговый HTTPS-адрес без завершающего слеша. В примере лимит файла составляет 1 ГиБ. Установите одинаковый лимит в API и Nginx.

Пример службы `/etc/systemd/system/karbolit.service`. Замените `ExecStart` на абсолютный путь к установленному Node.js и создайте отдельного системного пользователя `karbolit`.

```ini
[Unit]
Description=Karbolit API
After=network.target postgresql.service
Wants=postgresql.service

[Service]
User=karbolit
Group=karbolit
WorkingDirectory=/srv/karbolit/app
Environment=NODE_ENV=production
ExecStart=/usr/local/bin/node --env-file=/etc/karbolit/production.env wserver/server.mjs
Restart=on-failure
RestartSec=5s
UMask=0027

[Install]
WantedBy=multi-user.target
```

Включите автозапуск PostgreSQL и Nginx, а для API выполните `sudo systemctl daemon-reload` и `sudo systemctl enable --now karbolit`. Проверьте API командой `curl -fsS -o /dev/null http://127.0.0.1:3001/api/catalog`. После первого обновления потребуется войти и запросить ожидаемый код заново. Дальнейшие перезапуски API сохраняют действующие сессии, коды и подтверждения в PostgreSQL. Используйте один процесс API, чтобы ограничения частоты запросов учитывались совместно.

## 4. Настроить Nginx, DNS и HTTPS

В блоке `server` для сайта настройте раздачу сборки и прокси. Пример предполагает, что Nginx принимает соединение посетителя напрямую.

```nginx
root /var/www/karbolit;
index index.html;

add_header Content-Security-Policy "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:" always;
add_header X-Frame-Options SAMEORIGIN always;
add_header Referrer-Policy strict-origin always;

proxy_http_version 1.1;
proxy_set_header Host $host;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_set_header X-Real-IP $remote_addr;

location ~ ^/api/admin/materials/[0-9]+/files$ {
    client_max_body_size 1024m;
    proxy_pass http://127.0.0.1:3001;
}

location = /api/admin/data {
    client_max_body_size 30m;
    proxy_pass http://127.0.0.1:3001;
}

location /api/ {
    proxy_pass http://127.0.0.1:3001;
}

location ~ ^/(figurine|article)/?$ {
    proxy_pass http://127.0.0.1:3001;
}

location ~ ^/(catalog|carbolite|articles|login|account|admin(/(figures|materials|banners|authors|tags|figure-types|users))?|_design/(site-header|site-footer))/?$ {
    try_files /index.html =404;
}

location = /404.html {
    internal;
}

location / {
    error_page 404 /404.html;
    try_files $uri $uri/ =404;
}
```

Сохраните путь `/api/...` при проксировании. `TRUST_LOCAL_PROXY=true` разрешает Node.js использовать корректный `X-Real-IP` только для запросов от `127.0.0.1`. Nginx должен перезаписывать входящий заголовок, как в примере. При наличии CDN или внешнего прокси сначала настройте определение адреса клиента в Nginx по правилам этого прокси.

Выполните `sudo nginx -t`. Перед переключением DNS проверьте сайт по новому IP с нужным именем хоста через `curl --resolve`. Затем направьте DNS-записи сайта на сервер. Сохраните записи почты и проверьте, куда ведёт `AAAA`, если она есть. Выпустите сертификат для основного адреса и для `www`, если этот адрес используется. Настройте перенаправление HTTP на HTTPS и проверьте автоматическое продление сертификата.

## 5. Проверить запуск и резервные копии

- Откройте главную, каталог, карточку статуэтки и материал по прямой ссылке. Проверьте фотографии и скачивание PDF.
- Проверьте регистрацию и восстановление пароля с реальной почтой, сохранение аватара и отметки, вход обычным пользователем и администратором, загрузку вложения. Проверьте, что обычному пользователю недоступны данные админки.
- Проверьте заголовки CSP, X-Frame-Options и Referrer-Policy на главной и на карточке статуэтки, а также работу предпросмотра в админке.
- Проверьте запуск Nginx, PostgreSQL и API после перезагрузки. Настройте внешние проверки главной страницы и `/api/catalog`, а также уведомление о заполнении диска.
- Настройте регулярную копию PostgreSQL во внешнее закрытое хранилище. Проверьте восстановление в отдельной базе и окружении. Перед переключением сайта согласуйте короткое окно без записей, если после снятия копии кто-то продолжил менять рабочие данные.
