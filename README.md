# Minza Haider's academic website

This repository uses the forked Jekyll academic website layout and is published with GitHub Pages.

- Website: https://minzahaider.github.io/
- Site identity and résumé link: `_config.yml`
- Homepage, research areas, publications, teaching, academic service, consulting, and contact: `_pages/`
- Sidebar profile: `_data/pi.yml`
- Publications: `_data/publist.yml`
- Reports and presentations: `_data/technical_reports.yml`, `_data/conference_talks.yml`, `_data/poster_presentations.yml`
- Teaching appointments and homepage media: `_data/teaching.yml`, `_data/media.yml`

## Résumé

The **Résumé** navigation item opens the live Overleaf Viewer link. Edit and recompile the résumé in Overleaf; the website link continues to open that project. The website does not reformat or maintain a separate PDF copy. A separate CV link can be added later.

## Build and publish

Pull requests build the website and check the generated pages. Changes merged into `master` publish through `.github/workflows/pages.yml`. In repository Settings → Pages, select **GitHub Actions** as the source.

The site uses the original template's Jekyll 3 and Bootstrap structure, with Allan Lab's Lumen typography and publication wells. GitHub's supported Jekyll Pages action supplies the build environment, so Ruby does not need to be installed on your computer.

The template's MIT notice and acknowledgements remain in `_includes/README.md` and on the website acknowledgements page.
