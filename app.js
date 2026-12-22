const formatNumber = new Intl.NumberFormat("en-US");
const splitNames = { train: "Train", valid: "Validation", test: "Test" };
const sampleLimit = 12;

const elements = {
  totalImages: document.querySelector("#total-images"),
  birdImages: document.querySelector("#bird-images"),
  droneImages: document.querySelector("#drone-images"),
  trainingShare: document.querySelector("#training-share"),
  trainingCount: document.querySelector("#training-count"),
  classChart: document.querySelector("#class-chart"),
  splitChart: document.querySelector("#split-chart"),
  sampleCount: document.querySelector("#sample-count"),
  search: document.querySelector("#search-input"),
  classFilter: document.querySelector("#class-filter"),
  splitFilter: document.querySelector("#split-filter"),
  reset: document.querySelector("#reset-filters"),
  filterMessage: document.querySelector("#active-filter-message"),
  grid: document.querySelector("#image-grid"),
  emptyState: document.querySelector("#empty-state"),
  visibleCount: document.querySelector("#visible-count"),
  loadMore: document.querySelector("#load-more"),
  downloads: document.querySelector("#download-links"),
  dialog: document.querySelector("#image-dialog"),
  dialogImage: document.querySelector("#dialog-image"),
  dialogLabel: document.querySelector("#dialog-label"),
  dialogFilename: document.querySelector("#dialog-filename"),
};

let dataset;
let visibleLimit = sampleLimit;

function renderOverview(data) {
  elements.totalImages.textContent = formatNumber.format(data.totalImages);
  const classCounts = Object.fromEntries(data.classes.map((item) => [item.id, item.total]));
  elements.birdImages.textContent = formatNumber.format(classCounts.bird);
  elements.droneImages.textContent = formatNumber.format(classCounts.drone);
  const trainingSplit = data.splits.find((item) => item.id === "train");
  const trainingPercentage = (trainingSplit.total / data.totalImages) * 100;
  elements.trainingShare.textContent = `${trainingPercentage.toFixed(1)}%`;
  elements.trainingCount.textContent = `${formatNumber.format(trainingSplit.total)} training images`;
  elements.sampleCount.textContent = formatNumber.format(data.samples.length);

  elements.classChart.replaceChildren(
    ...data.classes.map((item) => {
      const share = (item.total / data.totalImages) * 100;
      const tile = document.createElement("div");
      tile.className = "class-tile";
      tile.style.setProperty("--tile-share", `${share}%`);
      tile.style.setProperty("--tile-color", item.id === "bird" ? "#789779" : "#d49a60");
      const top = document.createElement("div");
      top.className = "class-tile-top";
      const label = document.createElement("span");
      label.textContent = item.label;
      const percentage = document.createElement("span");
      percentage.textContent = `${share.toFixed(1)}%`;
      top.append(label, percentage);
      const total = document.createElement("strong");
      total.className = "class-tile-number";
      total.textContent = formatNumber.format(item.total);
      tile.append(top, total);
      return tile;
    }),
  );

  const maxSplit = Math.max(...data.splits.map((item) => item.total));
  elements.splitChart.replaceChildren(
    ...data.splits.map((item) => {
      const column = document.createElement("div");
      column.className = "split-column";
      const count = document.createElement("span");
      count.className = "split-count";
      count.textContent = formatNumber.format(item.total);
      const track = document.createElement("div");
      track.className = "split-track";
      const fill = document.createElement("div");
      fill.className = "split-fill";
      fill.style.height = `${(item.total / maxSplit) * 100}%`;
      track.append(fill);
      const label = document.createElement("span");
      label.className = "split-name";
      label.textContent = item.label;
      column.append(count, track, label);
      return column;
    }),
  );

  elements.downloads.replaceChildren(
    ...data.splits.filter((item) => item.id !== "train").map((item) => {
      const link = document.createElement("a");
      link.className = "download-link";
      link.href = encodeURIComponent(item.archive);
      link.download = item.archive;
      link.textContent = `↓ ${item.label}`;
      link.setAttribute("aria-label", `Download ${item.label.toLowerCase()} dataset archive`);
      return link;
    }),
  );
}

function filteredSamples() {
  const query = elements.search.value.trim().toLowerCase();
  const selectedClass = elements.classFilter.value;
  const selectedSplit = elements.splitFilter.value;
  return dataset.samples.filter((sample) => {
    const matchesSearch = !query || sample.filename.toLowerCase().includes(query);
    const matchesClass = selectedClass === "all" || sample.label === selectedClass;
    const matchesSplit = selectedSplit === "all" || sample.split === selectedSplit;
    return matchesSearch && matchesClass && matchesSplit;
  });
}

function createImageCard(sample) {
  const card = document.createElement("article");
  card.className = "image-card";

  const openButton = document.createElement("button");
  openButton.className = "image-button";
  openButton.type = "button";
  openButton.setAttribute("aria-label", `Open ${sample.label} image ${sample.filename}`);

  const image = document.createElement("img");
  image.src = sample.src;
  image.alt = `${sample.label} image from the ${splitNames[sample.split].toLowerCase()} split`;
  image.loading = "lazy";
  openButton.append(image);
  openButton.addEventListener("click", () => openPreview(sample));

  const info = document.createElement("div");
  info.className = "image-card-info";
  const top = document.createElement("div");
  top.className = "image-card-top";
  const label = document.createElement("span");
  label.className = `class-badge ${sample.label}`;
  label.textContent = sample.label;
  const split = document.createElement("span");
  split.className = "split-badge";
  split.textContent = splitNames[sample.split];
  top.append(label, split);
  const filename = document.createElement("span");
  filename.className = "image-filename";
  filename.title = sample.filename;
  filename.textContent = sample.filename;
  info.append(top, filename);

  card.append(openButton, info);
  return card;
}

function renderGallery() {
  const matches = filteredSamples();
  const visible = matches.slice(0, visibleLimit);
  elements.grid.replaceChildren(...visible.map(createImageCard));
  elements.emptyState.hidden = matches.length > 0;
  elements.grid.hidden = matches.length === 0;
  elements.visibleCount.textContent = matches.length
    ? `Showing ${visible.length} of ${matches.length} matching previews`
    : "";
  elements.loadMore.hidden = visible.length >= matches.length;

  const activeFilters = [];
  if (elements.classFilter.value !== "all") activeFilters.push(elements.classFilter.selectedOptions[0].textContent);
  if (elements.splitFilter.value !== "all") activeFilters.push(elements.splitFilter.selectedOptions[0].textContent);
  if (elements.search.value.trim()) activeFilters.push(`“${elements.search.value.trim()}”`);
  elements.filterMessage.textContent = activeFilters.length
    ? `${formatNumber.format(matches.length)} result${matches.length === 1 ? "" : "s"} · ${activeFilters.join(" / ")}`
    : "Showing all curated image previews";
}

function openPreview(sample) {
  elements.dialogImage.src = sample.src;
  elements.dialogImage.alt = `${sample.label} image`;
  elements.dialogLabel.textContent = `${sample.label.toUpperCase()} · ${splitNames[sample.split].toUpperCase()}`;
  elements.dialogFilename.textContent = sample.filename;
  elements.dialog.showModal();
}

async function initialize() {
  try {
    const response = await fetch("data.json");
    if (!response.ok) throw new Error(`Dataset manifest request failed (${response.status})`);
    dataset = await response.json();
    renderOverview(dataset);
    renderGallery();
  } catch (error) {
    console.error("Could not load the dataset explorer:", error);
    elements.filterMessage.textContent =
      "Dataset information could not be loaded. Start a local web server and refresh this page.";
  }
}

elements.search.addEventListener("input", () => {
  visibleLimit = sampleLimit;
  renderGallery();
});
elements.classFilter.addEventListener("change", () => {
  visibleLimit = sampleLimit;
  renderGallery();
});
elements.splitFilter.addEventListener("change", () => {
  visibleLimit = sampleLimit;
  renderGallery();
});
elements.reset.addEventListener("click", () => {
  elements.search.value = "";
  elements.classFilter.value = "all";
  elements.splitFilter.value = "all";
  visibleLimit = sampleLimit;
  renderGallery();
});
elements.loadMore.addEventListener("click", () => {
  visibleLimit += sampleLimit;
  renderGallery();
});
document.querySelector("#close-dialog").addEventListener("click", () => elements.dialog.close());
elements.dialog.addEventListener("click", (event) => {
  if (event.target === elements.dialog) elements.dialog.close();
});

initialize();
