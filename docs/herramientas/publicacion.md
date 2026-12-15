# Publicación

- `corepack pnpm tag:publish` ejecuta `scripts/tag-publish.ts`: comprueba que estás en `main` y que la etiqueta `v<versión>` no existe, ofrece subir los commits pendientes, crea la etiqueta y hace `git push origin main --tags`. Con `--dry-run` simula sin etiquetar ni subir.
- `.github/workflows/release.yml` se dispara con etiquetas `v*` y compila con `bun build ./src/index.ts --compile` para macOS (arm64, con firma ad-hoc), Ubuntu y Windows.
- El job `publish-release` crea la release de GitHub y el job `notify-server` avisa mediante un workflow reutilizable de `DisChord-Org/.github`.
