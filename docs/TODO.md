# transom TODO

Open work for transom. Finished work is deleted, not ticked: `git log` is the archive.
When work merges, retire its entry here in the same change.

Priority tags:
- **(P1)** — the wall can't show or hold something an agent sends it today
- **(P2)** — broad reach, or likely to cause friction
- **(P3)** — specialized, or resting on a foundation not built yet

Owner tags, after the priority:
- **[agent]** — an agent can take it alone, making any engineering call inside it
- **[maintainer]** — needs the maintainer: a look, name or feel he reserved, hands-on tuning, a ruling
  to revisit, or hardware or an account only he has
- **[recheck]** — unsure which; the next pass settles it
- **[waiting]** — nothing to do until something outside happens

---

- **(P2) [agent] An item opening in the lightbox shows a blank screen until it has loaded.**
  `PageLightbox` (`src/lightbox/PageLightbox.tsx`) mounts its `<iframe src="/page/<id>">` with nothing
  behind it, and `ImageLightbox` (`src/lightbox/ImageLightbox.tsx`) keeps the `<img>` hidden until
  `onLoad` sets `loaded`, so a large page or image reads as broken while it loads. Asked for a loading
  spinner in its place (2026-11-24).
  Closes when both lightboxes show a spinner from the moment they open until their frame or image
  fires `load`, and an error state if it never does.
