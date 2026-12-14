docker compose exec -e TEST_DB="$(grep '^DB_NAME=' .env.test | cut -d= -f2)" db \
  sh -c 'createdb -U "$POSTGRES_USER" "$TEST_DB"'