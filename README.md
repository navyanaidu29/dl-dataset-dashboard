# DL Dataset Dashboard

Bird vs. drone dataset files and documentation for the `dl-dataset-dashboard` repository.

## Static Website

The repository root contains a static dashboard with separate pages for the
overview, data distribution, and image gallery:

- `index.html` — dataset overview
- `distribution.html` — class and split analytics, detailed counts, and archive downloads
- `gallery.html` — searchable and filterable image previews

Run locally from the repository folder:

```powershell
py -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). To publish with GitHub
Pages, open **Settings → Pages**, choose **Deploy from a branch**, select
`main` and the `/ (root)` folder, then save. GitHub will show the public URL
in the Pages settings.

The existing Streamlit app is preserved in `app.py`:

```powershell
py -m pip install streamlit
py -m streamlit run app.py
```

## Repository Contents
- `Project Title.docx`, `Bird.docx`, `Drone.docx` — project overview and class notes
- `test-20261218T125347Z-1-001.zip` — test split archive
- `valid-20261218T130539Z-1-001.zip` — validation split archive
- `Drone.pdf` — drone class notes
- `assets/samples/` — 48 image previews used by the static gallery

## Training Data (`train-20261218T125901Z-1-001.zip`)
The full training archive (~62.4 MB, 2,662 images across `drone` and `bird`) exceeds GitHub's 25 MB browser upload limit, so host it externally and add the link here:
- Download link: `<paste Google Drive / Kaggle / Hugging Face URL>`

The static website displays statistics for all 3,319 images. Its download
buttons link only to the test and validation archives included in this repository.
