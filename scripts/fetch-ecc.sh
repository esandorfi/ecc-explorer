#!/bin/bash
# Fetch ECC content for build-time sync.
# Uses sparse checkout to only download skills/, agents/, commands/, and CHANGELOG.md.
set -e

ECC_DIR="${ECC_ROOT:-.ecc}"

echo "[fetch] Fetching ECC content into ${ECC_DIR}/"

if [ -d "$ECC_DIR/skills" ] && [ -d "$ECC_DIR/agents" ] && [ -d "$ECC_DIR/commands" ]; then
  echo "[fetch] ECC content already present. Pulling latest..."
  cd "$ECC_DIR"
  git pull --depth 1 origin main 2>/dev/null || true
  cd - > /dev/null
else
  rm -rf "$ECC_DIR"
  git clone --depth 1 --filter=blob:none --sparse \
    https://github.com/affaan-m/everything-claude-code.git "$ECC_DIR"
  cd "$ECC_DIR"
  git sparse-checkout set --skip-checks skills agents commands CHANGELOG.md
  cd - > /dev/null
fi

SKILL_COUNT=$(ls -d "$ECC_DIR"/skills/*/SKILL.md 2>/dev/null | wc -l)
AGENT_COUNT=$(ls "$ECC_DIR"/agents/*.md 2>/dev/null | wc -l)
CMD_COUNT=$(ls "$ECC_DIR"/commands/*.md 2>/dev/null | wc -l)

echo "[fetch] Found: ${SKILL_COUNT} skills, ${AGENT_COUNT} agents, ${CMD_COUNT} commands"
