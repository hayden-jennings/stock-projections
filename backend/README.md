# Backend Setup

## Install dependencies

If the project virtual environment already exists, install or refresh the backend packages with:

```bash
cd PROJECT PATH
venv/bin/python -m pip install -r backend/requirements.txt
```

## Run the API

Use the provided launcher so the backend always runs with the project virtual environment:

```bash
cd PROJECT PATH
backend/run_backend.sh
```

The API starts on `http://127.0.0.1:8000` by default.

## Override host or port

```bash
cd PROJECT PATH
HOST=0.0.0.0 PORT=8010 backend/run_backend.sh
```

## Available endpoints

- `GET /health`
- `GET /api/search?q=NVDA`
- `GET /api/financials/NVDA`
