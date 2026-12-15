#!/bin/sh
# Upload dist/ to Cloudflare Pages by hand. The Git integration is the normal path; see
# README.md, "Manual deploys". Usage: sh scripts/pages-deploy.sh production|preview
# Needs Node.js 22+ (Wrangler) and `npx wrangler@4.147.0 login`.
set -eu

project=${CF_PAGES_PROJECT:-arodoo}

case ${1:-} in
  production)
    branch=main
    ;;
  preview)
    branch=$(git branch --show-current)
    if [ -z "$branch" ] || [ "$branch" = main ]; then
      echo "deploy:preview needs a feature branch checked out (got '${branch:-detached HEAD}')." >&2
      echo "Use 'npm run deploy' for production." >&2
      exit 1
    fi
    ;;
  *)
    echo "usage: sh scripts/pages-deploy.sh production|preview" >&2
    exit 2
    ;;
esac

exec npx --yes wrangler@4.147.0 pages deploy dist --project-name "$project" --branch "$branch"
