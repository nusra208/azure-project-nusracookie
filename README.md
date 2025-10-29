# Nusra Cookie System — Backend, Nginx, and Ops

This README documents everything outside of the `front_end/` folder: backend API (Flask/Gunicorn), Azure Table Storage usage, Nginx reverse proxy, scripts, and troubleshooting.

## Overview
- Backend API: Flask app in `app.py`, exposed via WSGI in `wsgi.py`
- Process manager: Gunicorn
- Reverse proxy: Nginx (see `nginx.conf`), serves API at `/api/` and can proxy the frontend at `/`
- Persistence: Azure Table Storage (Managed Identity via `DefaultAzureCredential`)

## Prerequisites
- Python 3.9+ recommended
- Pip
- Nginx (on server/VM)
- Azure VM with Managed Identity enabled and role "Storage Table Data Contributor" on the storage account

## Install Python dependencies
```bash
pip3 install -r requirements.txt
```

## VM setup and run (WSGI/Gunicorn)
```bash
# One-time VM setup (Node 18, npm clean install, next fallback, etc.)
./setup_vm.sh

# Install Python deps
pip3 install -r requirements.txt

# Run backend with Gunicorn on 0.0.0.0:5001
gunicorn --bind 0.0.0.0:5001 --workers 2 --timeout 30 wsgi:application
```
- Bindings: Gunicorn listens on `0.0.0.0:5001`
- WSGI entry: `wsgi:application`

## API Endpoints
- GET `/api/health` — Health check
- POST `/api/orders` — Create an order; persists to Azure Table Storage
- GET `/api/orders` — List orders from Azure Table Storage

Example test script:
```bash
python3 test_order.py
```

## Azure Table Storage
- Config is in `app.py` using `DefaultAzureCredential()`
- Storage account: `nuscookiestorage`
- Table name: `ordertable`
- Entity keys: `PartitionKey` = delivery method (`pickup`/`delivery`), `RowKey` = `orderId` (UUID)

Ensure the VM Managed Identity has:
- Role: Storage Table Data Contributor on the storage account
- Network: Storage firewall allows access (or add VM’s subnet as exception)

Reload Nginx after changes:
```bash
sudo cp nginx.conf /etc/nginx/sites-available/default
sudo nginx -t
sudo systemctl restart nginx
```

## Logging & Prints
- Gunicorn logs to stdout/stderr (surface in your terminal/session where started)
- Flask app uses Python logging (INFO level)
- Order creation prints order details and persistence status

## Repository Structure (non-frontend)
```
app.py               # Flask app (API)
wsgi.py              # WSGI entry (exports `application`)
nginx.conf           # Nginx reverse proxy config
requirements.txt     # Python deps
test_order.py        # Sample order POST
az_table_query.py    # (optional) sample table queries if present
```

