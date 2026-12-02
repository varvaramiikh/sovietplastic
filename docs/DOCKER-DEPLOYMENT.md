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

Сервис `restore` завершится с кодом 0 после восстановления и выдачи прав роли приложения. При последующих запусках он использует существующую базу в томе `pgdata`. Сайт отвечает на `http://127.0.0.1:8080`. PostgreSQL и порт Node.js доступны внутри проекта Compose. Nginx публикует порт сайта и проксирует запросы на `api:3001` через сеть Compose. После отдельного перезапуска API веб-контейнер продолжает работать.

## Домен, HTTPS и почта

Укажите итоговый адрес сайта в `APP_ORIGIN`, например `https://example.ru`, и установите `COOKIE_SECURE=true`. Заполните `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_FROM` и `SMTP_PASS` для почты. API использует SMTP с TLS на порту 465.

На сервере настройте DNS, сертификат и внешний Nginx. Добавьте в HTTPS-блок домена следующий прокси.

```nginx
client_max_body_size 1024m;

location / {
    proxy_http_version 1.1;
    proxy_request_buffering off;
    proxy_set_header Host $http_host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_pass http://127.0.0.1:8080;
}
```

Для ограничения запросов авторизации внешний Nginx перезаписывает `X-Real-IP` адресом посетителя. Если перед ним работает CDN или ещё один прокси, настройте определение адреса клиента на внешнем Nginx. После смены настроек выполните `docker compose up -d --build --wait`. Проверьте вход, доставку писем, выдачу фотографий и скачивание PDF по HTTPS.

## Обновление и резервные копии

- После обновления исходников выполните `docker compose up -d --build --wait`. При диагностике используйте `docker compose logs --tail 100 restore api web`.
- Для обычной остановки используйте `docker compose down`. Флаг `--volumes` удаляет данные PostgreSQL.
- Для резервной копии запустите на Linux `docker compose exec -T db pg_dump -U postgres -Fc carbol > carbol-current.backup`. Храните копии вне сервера и проверяйте восстановление в отдельном проекте Compose.
