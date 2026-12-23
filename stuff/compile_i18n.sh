#!/usr/bin/env bash

set -euo pipefail

OMEGAUP_ROOT="$(git rev-parse --show-toplevel)"
PYTHON="${OMEGAUP_ROOT}/stuff/venv/bin/python3"

if [[ ! -x "${PYTHON}" ]]; then
  cat >&2 <<EOF
Missing local Python environment: ${PYTHON}

Create it with:
  python3 -m venv stuff/venv
  ./stuff/venv/bin/python3 -m pip install -r stuff/i18n_requirements.txt

If your default python3 cannot create virtual environments, use another
installed Python version with venv support, for example python3.13.

Then run:
  pnpm i18n:compile
EOF
  exit 1
fi

exec "${PYTHON}" "${OMEGAUP_ROOT}/stuff/compile_i18n.py"
