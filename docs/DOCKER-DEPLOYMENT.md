# Развёртывание «Советского пластика» через Docker Compose

Для запуска нужны Docker с Compose, исходники проекта и проверенная копия PostgreSQL `carbol-release-latest.backup`. Храните архив базы вне публичного каталога сайта и Git.

## Первый запуск

1. Из корня проекта скопируйте `.env.example` в `.env`. В PowerShell используйте `Copy-Item .env.example .env`. На Linux выполните `cp .env.example .env` и `chmod 600 .env`.
2. Откройте `.env` и задайте два разных пароля. `POSTGRES_PASSWORD` используется для восстановления и обслуживания базы. `DB_PASSWORD` относится к роли сайта `karbolit_app`.
3. Положите архив в `database/import/carbol-release-latest.backup` или укажите абсолютный путь к нему в `DB_BACKUP`. Для местной проверки подходят `APP_ORIGIN=http://127.0.0.1:8080` и `COOKIE_SECURE=false`. При изменении порта укажите одно и то же значение в `WEB_PORT` и адресе `APP_ORIGIN`.
4. Соберите и запустите контейнеры.

   ```sh
   docker compose up -d --build --wait
   docker compose ps -a
   curl -fsS -o /dev/null http://127.0.0.1:8080/api/catalog
   ```

   На Windows для последней команды используйте `curl.exe -fsS -o NUL http://127.0.0.1:8080/api/catalog`.

Сервис `restore` завершится с кодом 0 после восстановления базы, применения миграции авторизации и выдачи прав роли приложения. Миграция также применяется к существующей базе в томе `pgdata`. Сайт отвечает на `http://127.0.0.1:8080`. PostgreSQL и порт Node.js доступны внутри проекта Compose. После отдельного перезапуска API действующие сеансы и почтовые подтверждения сохраняются. Сеансы и коды, выданные до первого обновления, потребуется получить заново.

## Почта на локальном стенде

Оставьте локальный HTTP-адрес в `APP_ORIGIN` и запустите Compose с дополнительным файлом.

```sh
docker compose -f docker-compose.yaml -f docker-compose.local-mail.yaml up -d --build --wait
```

Этот вариант направляет письма регистрации и восстановления в Mailpit. Откройте `http://127.0.0.1:8025`, найдите письмо по тестовому адресу и введите код на сайте. SMTP и почтовые учётные данные для локальной проверки не требуются. Код действует 10 минут. Для сброса пароля используйте ранее зарегистрированный на стенде адрес. [Документация Mailpit](https://mailpit.axllent.org/docs/install/docker/)

## Домен, HTTPS и почта

На внешнем экземпляре запустите основной файл Compose. Укажите итоговый адрес сайта в `APP_ORIGIN`, например `https://example.ru`, и установите `COOKIE_SECURE=true`. Заполните `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_FROM` и `SMTP_PASS`. API использует TLS на порту 465 и требует STARTTLS при выборе другого порта, например 587.

На сервере настройте DNS, сертификат и внешний Nginx. Добавьте в HTTPS-блок домена следующий прокси.

```nginx
client_max_body_size 1024m;

location / {
    proxy_http_version 1.1;
    proxy_request_buffering off;
    proxy_set_header Host $http_host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_pass http://127.0.0.1:8081;
}
```

Внешний Nginx подключается к порту `WEB_PROXY_PORT` (по умолчанию 8081), опубликованному только на loopback. Он перезаписывает `X-Real-IP` адресом посетителя для ограничения запросов авторизации. На порту `WEB_PORT` внутренний Nginx использует адрес соединения. При наличии CDN или промежуточного прокси настройте `set_real_ip_from` для доверенных адресов этого прокси и `real_ip_header` для заголовка, который он перезаписывает. После обновления выполните `docker compose up -d --build --wait`. Проверьте по HTTPS вход, доставку писем, выдачу фотографий, скачивание PDF и заголовки главной и карточки. Если внешний Nginx тоже выставляет CSP и X-Frame-Options, согласуйте их с политикой сайта, разрешающей предпросмотр с того же источника.

## Обновление и резервные копии

- После обновления исходников выполните `docker compose up -d --build --wait`. При диагностике используйте `docker compose logs --tail 100 restore api web`.
- Для обычной остановки используйте `docker compose down`. Флаг `--volumes` удаляет данные PostgreSQL.
- Для резервной копии запустите на Linux `docker compose exec -T db pg_dump -U postgres -Fc --exclude-table-data=public.auth_session --exclude-table-data=public.auth_verification carbol > carbol-current.backup`. Храните копии вне сервера и проверяйте восстановление в отдельном проекте Compose.
