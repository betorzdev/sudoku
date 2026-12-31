#!/bin/sh
# Builds Ferdoku for the browser and publishes it at https://betorzdev.github.io/sudoku/, for whoever has an
# iPhone: opened in Safari and added to the home screen, it works like an app.
#   tools/web.sh            builds it and publishes it, from an up to date dev
#   tools/web.sh --build    only builds it, in dist/web
# What it publishes is the gh-pages branch, with the built files and nothing else: one commit that replaces the
# last. GitHub Pages has to be set to serve that branch, from its root.
set -eu
cd "$(dirname "$0")/.."
case "${1:-}" in
  '' | --build) ;;
  *) echo "usage: tools/web.sh [--build]" >&2; exit 2 ;;
esac

if [ "${1:-}" != --build ]; then
  git fetch -q origin dev
  [ -z "$(git status --porcelain)" ] && [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/dev)" ] || {
    echo 'Only what is in origin/dev is published, with nothing uncommitted' >&2
    exit 1
  }
fi

out="$PWD/dist/web"
rm -rf "$out"
WEB_BASE_URL=/sudoku npx expo export --platform web --output-dir dist/web
node tools/worker.js dist/web
# Without it GitHub leaves out the folders that start with "_".
touch "$out/.nojekyll"
[ "${1:-}" = --build ] && exit 0

# A commit made apart, with its own index: the branch and the files being worked on are not touched.
version=$(git rev-parse --short HEAD)
index=$(mktemp -d)
trap 'rm -rf "$index"' EXIT
export GIT_INDEX_FILE="$index/index" GIT_WORK_TREE="$out"
GIT_DIR=$(git rev-parse --absolute-git-dir)
export GIT_DIR
# --force: the fonts are in a folder called node_modules, which .gitignore may leave out.
(cd "$out" && git add --force --all .)
commit=$(git commit-tree "$(git write-tree)" -m "web build of $version")
git push --force origin "$commit:refs/heads/gh-pages"
