import zipfile
import streamlit as st

st.set_page_config(page_title="DL Dataset Dashboard", layout="wide")

st.title("DL Dataset Dashboard")
st.caption("Bird vs. Drone dataset overview (navyanaidu29/dl-dataset-dashboard)")

archives = [
    ("Validation", "valid-20261218T130539Z-1-001.zip"),
    ("Test", "test-20261218T125347Z-1-001.zip"),
]

cols = st.columns(len(archives))
for col, (label, filename) in zip(cols, archives):
    with col:
        try:
            with zipfile.ZipFile(filename) as zf:
                entries = [n for n in zf.namelist() if not n.endswith("/")]
            st.metric(label=f"{label} Split", value=len(entries))
            with st.expander(f"Sample files ({filename})"):
                st.write(entries[:20])
        except FileNotFoundError:
            st.warning(f"Missing `{filename}`")

st.divider()
st.subheader("Training Data")
st.info(
    "The full training archive (`train-20261218T125901Z-1-001.zip`, ~62.4 MB) is hosted outside GitHub. "
    "Add its download link in `README.md`."
)
