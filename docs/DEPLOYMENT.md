# Развёртывание сайта «Советский пластик»

Руководство для специалиста, который публикует сайт на существующем домене. Пример рассчитан на Linux с Nginx, одним процессом Node.js и PostgreSQL на том же сервере. Домен `example.ru` и пути в командах замените на фактические.

## 1. Получить файлы и параметры

| Файл | Назначение |
| --- | --- |
| Ветка `deployment-ready` | Исходники сайта и API, шаблон настроек и это руководство |
| `carbol-release.backup` | Архив PostgreSQL 18.7 в формате Custom, со схемой и данными |
| `carbol-release-files.zip` | Содержимое `wserver/uploads/` и `wserver/data/collections/` для восстановления вложений, аватаров и отметок |

Архивы базы и файлов содержат данные сайта. Храните их в закрытом каталоге вне корня Nginx. Пароль роли PostgreSQL создаётся на сервере. Пароль приложения для SMTP и доступ администратора сайта передаются по защищённому каналу отдельно. Для подключения счётчика `114800270` доступ к аккаунту Яндекса не требуется.

## 2. Восстановить базу и файлы

1. Подготовьте PostgreSQL 18 и Node.js 22 LTS. Порты базы `5432` и API `3001` оставьте доступны только локально. Разрешите входящий трафик на `80/443` и исходящий SMTP на `465`, если используется Яндекс Почта.
2. Создайте пустую базу `carbol`. Восстановите архив через `pg_restore`. Пример предполагает локальный административный доступ `sudo -u postgres`.

   ```bash
   sudo -u postgres createdb carbol
   sudo -u postgres pg_restore --dbname=carbol --no-owner --no-acl \
     --single-transaction --exit-on-error < carbol-release.backup
   ```

3. Проверьте таблицы `figure`, `photo`, `info`, `users`, `banner` и `material_asset`. В исходной базе уже проверили наличие `info.visible` и `users.is_blocked`, необязательность `figure.kind_id` и удаление старых полей логина и валюты. Сверьте эти признаки после восстановления. Скрипт импорта из Microsoft SQL Server для этого архива не нужен.
4. Создайте роль приложения, например `karbolit_app`, с `LOGIN` и отдельным паролем. В `psql` команда `\password karbolit_app` запрашивает пароль интерактивно. Выдайте права в базе `carbol`.

   ```sql
   GRANT CONNECT ON DATABASE carbol TO karbolit_app;
   GRANT USAGE ON SCHEMA public TO karbolit_app;
   GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO karbolit_app;
   GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO karbolit_app;
   ```

5. Распакуйте `carbol-release-files.zip` в закрытый каталог. Перенесите содержимое `wserver/uploads/` в `/var/lib/karbolit/uploads/`, а содержимое `wserver/data/collections/` в `/var/lib/karbolit/collections/`. Дайте пользователю API право чтения и записи. Сохраняйте вложенную структуру папок и идентификаторы записей в базе.
6. Проверьте, какие администраторы и тестовые аккаунты пришли из исходной базы, согласуйте учётные записи для публикации.

## 3. Собрать сайт и запустить API

Клонируйте репозиторий с веткой `deployment-ready`, например в `/srv/karbolit/app`. Из корня проекта выполните `npm ci` и `npm run build`. Разместите содержимое `dist/` в `/var/www/karbolit`. Сборка `npm run build:pages` предназначена для демонстрации на GitHub Pages.

Возьмите `wserver/.env.example` за основу закрытого `/etc/karbolit/production.env`. Файл должен читаться пользователем API. Заполните значения `DB_PASSWORD` и `SMTP_PASS` реальными паролями.

```dotenv
APP_ORIGIN=https://example.ru
AUTH_PORT=3001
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

UPLOADS_DIR=/var/lib/karbolit/uploads
COLLECTIONS_DIR=/var/lib/karbolit/collections
MAX_MATERIAL_FILE_MB=100
```

В `APP_ORIGIN` используйте итоговый HTTPS-адрес без завершающего слеша. В примере лимит файла составляет 100 МБ. Установите одинаковый лимит в API и Nginx.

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

Включите автозапуск PostgreSQL и Nginx, а для API выполните `sudo systemctl daemon-reload` и `sudo systemctl enable --now karbolit`. Проверьте API командой `curl -fsS -o /dev/null http://127.0.0.1:3001/api/catalog`. Сессии и одноразовые коды хранятся в памяти процесса. После перезапуска потребуется войти заново. Для текущей реализации сохраните один процесс API.

## 4. Настроить Nginx, DNS и HTTPS

В блоке `server` для сайта настройте раздачу сборки и прокси. Пример предполагает, что Nginx принимает соединение посетителя напрямую.

```nginx
root /var/www/karbolit;
index index.html;

proxy_http_version 1.1;
proxy_set_header Host $host;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_set_header X-Real-IP $remote_addr;

location ~ ^/api/admin/materials/[0-9]+/files$ {
    client_max_body_size 100m;
    proxy_pass http://127.0.0.1:3001;
}

location /api/ {
    proxy_pass http://127.0.0.1:3001;
}

location / {
    try_files $uri $uri/ /index.html;
}
```

Сохраните путь `/api/...` при проксировании. `TRUST_LOCAL_PROXY=true` разрешает Node.js использовать корректный `X-Real-IP` только для запросов от `127.0.0.1`. Nginx должен перезаписывать входящий заголовок, как в примере. При наличии CDN или внешнего прокси сначала настройте определение адреса клиента в Nginx по правилам этого прокси.

Выполните `sudo nginx -t`. Перед переключением DNS проверьте сайт по новому IP с нужным именем хоста через `curl --resolve`. Затем направьте DNS-записи сайта на сервер. Сохраните записи почты и проверьте, куда ведёт `AAAA`, если она есть. Выпустите сертификат для основного адреса и для `www`, если этот адрес используется. Настройте перенаправление HTTP на HTTPS и проверьте автоматическое продление сертификата.

## 5. Проверить запуск и резервные копии

- Откройте главную, каталог, карточку статуэтки и материал по прямой ссылке. Проверьте фотографии и скачивание PDF.
- Проверьте регистрацию и восстановление пароля с реальной почтой, сохранение аватара и отметки, вход обычным пользователем и администратором, загрузку вложения. Проверьте, что обычному пользователю недоступны данные админки.
- В Метрике проверьте тестовый визит и запись Вебвизора на итоговом домене. Счётчик работает в обычной production-сборке на публичных страницах.
- Проверьте запуск Nginx, PostgreSQL и API после перезагрузки. Настройте внешние проверки главной страницы и `/api/catalog`, а также уведомление о заполнении диска.
- Настройте регулярную копию PostgreSQL и обеих папок `/var/lib/karbolit/` во внешнее закрытое хранилище. Проверьте восстановление комплекта в отдельной базе и окружении. Перед переключением сайта согласуйте короткое окно без записей, если после снятия копии кто-то продолжил менять рабочие данные.
