# Information Security Using Artificial Neural Network

[![Tests](https://github.com/Deydebjit8/Bsc_Ann_Cryptography_Project/actions/workflows/tests.yml/badge.svg)](https://github.com/Deydebjit8/Bsc_Ann_Cryptography_Project/actions/workflows/tests.yml)

**B.Sc. (Honours) Computer Science project** — *A Survey on Information Security Using Artificial Neural Network*

A symmetric-key encryption and decryption heuristic organised as a fixed data flow of eight processing nodes (the report presents it as a feed-forward network; there is no learning step). Implemented as a REST API (FastAPI) backed by MySQL, with a React + Tailwind CSS web client, a command-line tool, automated tests, Docker support and CI.

| | |
|---|---|
| **Authors** | Arka Maity, Debjit Dey, Shouvik Sarkar |
| **Supervisor** | Dr. Soumya Paul |
| **Institution** | Ramakrishna Mission Vivekananda Centenary College, Rahara, Khardaha, West Bengal 700118 |
| **Programme** | B.Sc. (Hons) Computer Science, Semester VI (paper code CMSA DSE-VI) |
| **Report** | April 2024 — [docs/project-report.pdf](docs/project-report.pdf) |

> **Educational project, not production cryptography.** The algorithm is a custom XOR-and-rearrangement heuristic. Do not use it to protect passwords, financial or medical data, API keys or any other real secret. See [Limitations](#limitations).

## Abstract

Ensuring information security in long-distance transmissions across computer networks is difficult. The project studies how artificial neural networks (ANNs) can help and develops a symmetric-key cryptographic system on a feed-forward neural architecture, aimed at data confidentiality and message authentication during transmission.

**Keywords:** information security · artificial neural networks · feed-forward neural network · symmetric-key cryptography · data confidentiality · message authentication · long-distance transmission · network resilience

## Objectives and status

| Objective in the report | Status in this repository |
|---|---|
| **Enhanced data confidentiality** — a dynamic, unpredictable encryption process | Implemented as key-dependent XOR followed by a fixed eight-node rearrangement. The process is deterministic and of educational strength only. |
| **Robust message authentication** — verify the origin and prevent tampering | Not implemented, neither in the report's code nor here. |
| **Long-distance network resilience** — delays and varying packet sizes | Messages of any length work and the ciphertext is a printable ASCII token, served over HTTP from anywhere. |

## Architecture

```text
┌─────────────────┐       HTTP/JSON        ┌──────────────────┐       SQL        ┌───────────┐
│  React client    │ ───────────────────▶  │  FastAPI backend │ ───────────────▶ │   MySQL   │
│  (Vite, Tailwind)│ ◀───────────────────  │  /api/encrypt     │ ◀─────────────── │  history  │
│  localhost:5173   │                       │  /api/decrypt     │                   │   table   │
└─────────────────┘                        │  /api/history     │                   └───────────┘
                                             └──────────────────┘
```

1. **Key generation** — the key has 8 characters: absolute differences between neighbouring character codes of the message's first 8 characters (the message is repeated if it is shorter).
2. **Input layer** — every character is XOR-ed with the cyclic key, giving the intermediate ciphertext.
3. **Hidden layer** — Node 1 and Node 2 hold the alphabetic and non-alphabetic values; Nodes 3 to 6 are their even and odd positions; Node 7 = Node 3 + Node 6 and Node 8 = Node 4 + Node 5.
4. **Output layer** — Node 7 + Node 8 is the final ciphertext. Every value keeps its original index.
5. **Decryption** — sort the values by index, then XOR with the key again.

The nodes are fixed processing steps; nothing is trained. [docs/algorithm.md](docs/algorithm.md) has the full worked example, the report's sample runs and a list of differences between the report's hand-worked example and its source code.

Every `/api/encrypt` and `/api/decrypt` call is logged to MySQL (plaintext, key, token, success/failure) so the **History** tab in the web client — and the `/api/history` endpoint — show a real, queryable audit trail. This is an academic demo: a production system would never log secrets like this.

## Repository structure

```text
.
├── backend/                     FastAPI + SQLAlchemy + MySQL
│   ├── app/
│   │   ├── api/                 routes.py, schemas.py
│   │   ├── core/
│   │   │   └── crypto_system.py key generation, encryption, decryption
│   │   ├── db/                  database.py, models.py
│   │   ├── cli.py               command-line tool
│   │   └── main.py              FastAPI app, CORS, startup
│   ├── tests/                   automated crypto/API/CLI tests and report reference checks
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/                     React + TypeScript + Tailwind CSS (Vite)
│   ├── src/
│   │   ├── api/client.ts        fetch wrapper
│   │   ├── components/          EncryptPanel, DecryptPanel, HistoryPanel, NodeTable
│   │   └── App.tsx
│   ├── .env.example
│   └── Dockerfile
├── docs/
│   ├── algorithm.md              algorithm, worked example, report vs. code, limitations
│   ├── project-report.pdf        the B.Sc. project report
│   └── survey.md                 background, literature survey, applications, bibliography
├── .github/workflows/tests.yml   backend tests (with a real MySQL service) + frontend build
├── docker-compose.yml            MySQL + backend + frontend, one command
├── PROJECT_INFO.md               objectives, SRS, schedule, tools, testing, future scope
└── README.md
```

## Supported versions

| Component | Tested | Notes |
|---|---|---|
| Python | 3.13, 3.15 | Full test suite (83 tests) passes on both. Any 3.13+ works. |
| Node.js | 22 LTS, 26 | `npm run lint` and `npm run build` pass on both. |
| MySQL | 8.0 | CI runs the live smoke test against it. |
| MariaDB | 10.4 and newer (XAMPP's 10.4.32 included) | Use the same `mysql+pymysql://` URL. SQLAlchemy falls back to `lastrowid` below 10.5, so no code change is needed. CI runs the live smoke test against `mariadb:10.4`. |

## Quick start (local, no Docker)

### 1. Clone

```bash
git clone https://github.com/Deydebjit8/Bsc_Ann_Cryptography_Project.git
cd Bsc_Ann_Cryptography_Project
```

### 2. Set up MySQL

```sql
CREATE DATABASE ann_crypto;
CREATE USER 'ann_app'@'localhost' IDENTIFIED BY 'ann_app_pw';
GRANT ALL PRIVILEGES ON ann_crypto.* TO 'ann_app'@'localhost';
FLUSH PRIVILEGES;
```

Tables are created automatically the first time the backend starts — no migrations to run.

### 3. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # adjust DATABASE_URL if needed
uvicorn app.main:app --reload
```

API now runs at `http://localhost:8000` (interactive docs at `http://localhost:8000/docs`).

### 4. Frontend

```bash
cd frontend
npm install
cp .env.example .env             # adjust VITE_API_BASE_URL if the backend isn't on localhost:8000
npm run dev
```

Open `http://localhost:5173`. The **Encrypt** tab shows the key, the intermediate and final ciphertext, the token and the eight nodes; **Decrypt** takes a token and a hexadecimal key; **History** lists past calls from MySQL.

### 5. Command line (backend's virtualenv)

```bash
python -m app.cli                            # interactive menu
python -m app.cli demo "Namaste India!"      # encrypt and decrypt, like the report's program
python -m app.cli encrypt "Namaste India!"   # print the key (hex) and the token
python -m app.cli decrypt TOKEN KEY_HEX      # recover the plaintext
```

### 6. Use the crypto module from Python

```python
from app.core.crypto_system import decrypt, encrypt, key_from_hex

result = encrypt("Namaste India!")
result["key_hex"]   # '2e130c0c12010f45' - share separately from the token
result["token"]     # printable ciphertext: values + indices, no key
decrypt(result["token"], key_from_hex(result["key_hex"]))   # 'Namaste India!'
```

## Quick start (Docker)

```bash
docker compose up --build
```

Spins up MySQL, the backend (`:8000`) and the frontend (`:5173`) together. First boot takes a few seconds while MySQL initialises; the backend waits for it (`depends_on: condition: service_healthy`) and creates its tables on startup.

> The compose file was validated with `docker compose config` during development; build/run wasn't exercised in the sandbox that produced this repo (no Docker daemon available there). The equivalent native stack — MySQL + FastAPI + Vite, wired together exactly as in `docker-compose.yml` — was run end-to-end, including a real browser-style CORS preflight and POST. Do a `docker compose up --build` once on your machine before relying on it for a demo.

## API reference

| Method | Path | Body | Notes |
|---|---|---|---|
| `GET` | `/api/health` | — | `{"status": "ok"}` |
| `POST` | `/api/encrypt` | `{"plaintext": "..." }` | Returns key (hex + chars), intermediate/final ciphertext, token, and the eight nodes. Logs to history. |
| `POST` | `/api/decrypt` | `{"token": "...", "key_hex": "..." }` | Returns `{"plaintext": "..." }`. Logs to history, including failures. |
| `GET` | `/api/history?limit=50` | — | Most recent calls first, newest first. |
| `DELETE` | `/api/history` | — | Clears the log. |

Full interactive docs (generated by FastAPI) at `/docs` once the backend is running.

## Tests

```bash
cd backend
source .venv/bin/activate
pytest -q
```

83 tests cover key generation, the eight nodes, token validation, hexadecimal keys, round trips (Unicode, control characters), the command-line tool, and all five REST endpoints — the API tests run against a real throwaway SQLite database per test (fast, no server needed) so `pytest` works with no setup; the app itself targets MySQL in dev/prod via `DATABASE_URL`. The suite was also run against a live MySQL instance during development to confirm the SQL dialect and schema are correct (see `docs/algorithm.md` for the full verification notes). It also checks that the code reproduces the three console runs printed in the report and agrees with the report's original source code (`backend/tests/report_reference.py`) on random messages. GitHub Actions runs it — with a real MySQL service container — on every push.

## Deploy

**Backend** — any host that runs a Docker container or a Python ASGI app (Render, Railway, Fly.io, a VM) works. Point `DATABASE_URL` at a managed MySQL instance (PlanetScale, RDS, Railway's MySQL, etc.). The container listens on `$PORT` when the platform injects one, and falls back to 8000.

**Frontend** — build with `npm run build` (outputs static files to `frontend/dist/`) and serve from any static host (Netlify, Vercel, GitHub Pages, S3+CloudFront, or the bundled Nginx Docker image). Set `VITE_API_BASE_URL` at build time to the backend's public URL — Vite environment variables are baked in at build time, not read at runtime.

## Limitations

- The key is derived from the first 8 characters of the message and must be sent separately. A message that starts with one repeated character (for example `aaaa`) gives an all-zero key, and XOR then changes nothing.
- An 8-character repeating XOR key falls to standard frequency and known-plaintext attacks. The node rearrangement is a fixed public permutation whose indices travel with the ciphertext, so it adds no strength.
- There is no authentication or integrity check: a wrong key or a modified token is not detected.
- The "neural network" is a fixed data-flow of eight nodes with no learning step.
- The history log stores plaintext and keys in the clear for demo purposes. A real system would never do this.

More in [docs/algorithm.md](docs/algorithm.md#9-limitations). For real applications use a vetted library and an authenticated cipher such as AES-GCM.

## Future scope

From the report:

- Add asymmetric cryptography as a basis for secure communication between the parties involved.
- Build more complex mathematical functions into the network architecture.
- Generate nodes dynamically so that the network can adapt its structure while it runs.

## Further reading

- [PROJECT_INFO.md](PROJECT_INFO.md) — objectives, requirements, feasibility, schedule, tools and testing.
- [docs/survey.md](docs/survey.md) — ANN background, literature survey, applications and bibliography.

## License

No license file has been added yet, so all rights remain with the authors. The authors should agree on a license (and check the college's rules) before adding a `LICENSE` file.
