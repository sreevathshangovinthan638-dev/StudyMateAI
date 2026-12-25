set -eu
python manage.py migrate --noinput
python manage.py collectstatic --noinput
exec gunicorn server.wsgi:application --workers 1 --threads 2 --timeout 60 --bind 0.0.0.0:$PORT
