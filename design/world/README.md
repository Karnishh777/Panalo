# Panalo World: design exploration

Nothing in this folder is wired into the app. Production code is unchanged.

| Folder | What it is |
| --- | --- |
| `baseline/` | The restored "Panalo World Remix" (index.html, ui.js, adapt.js, room3d.js). Open `baseline/index.html` through a local server; the room loads three.js from jsDelivr. |
| `backup-cream-editorial/` | Backup of the earlier "cream editorial" redesign canvas, kept before the restore. |
| `showcase/` | Three directions (Cutaway, Today in Panels, Flat-lay), each in Panalo World and Panalo / Black, plus a comparison. Static mockups only. |

Checksums of the restored scripts (sha256), to compare with the original ZIP:

- adapt.js `4846364b66147995db273ddc2ef72d743b1bec09b3d42999277865eb899720ea`
- room3d.js `3fad1d83c3939deb1f0a0a3ea71a51c5a8180a32a3899767ca46429f030e1766`
- ui.js `797cb0eb8283f3925eab010b8c6855e6cc700865dd164cd8d39908f7e60feab2`

`showcase/index.html` has no doctype on purpose (it is published as an artifact, which adds one). To view it locally, serve the folder and open it; browsers render it fine.
