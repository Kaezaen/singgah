# Singgah · Explorer storyboard

Read with the [product gates](product.md#phase-gates). These are layout sketches for the five-object concept. The [reference image](../../Singgah_%20Illustrated%20West%20Sumatra%20travel%20atlas.png) shows the middle desktop frame. In the three-object demo, omit the palace and Mentawai control, keep the islands, and defer search, categories and saves to Phase 04.

**Built on 27 December 2026.** Phones use their own tall scene and show all five places at rest. The card on a phone is as tall as its content, up to 76% of the map. Selection uses a paper ring with a yellow halo and a yellow primary action, as in the prototype Adit approved. Where the sketches below differ, the built version leads.

## Three frames

The sketches abbreviate full HTML names. J is Jam Gadang, D is Danau Maninjau, P is Istano Basa Pagaruyung, M is Kepulauan Mentawai and A is Pantai Air Manis. Waves mark still sea, dots mark islands and brackets mark selection. “⛶” represents fit and “catatan” stands for the full scale caption. The focus outline returns to J on keyboard dismissal.

### 390×844

```text
Rest                     Selected                 Closed
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│ Singgah    Simpanan │  │ Singgah    Simpanan │  │ Singgah    Simpanan │
│ Mau singgah ke mana?│  │ Mau singgah ke mana?│  │ Mau singgah ke mana?│
│ Peta / Daftar Saring│  │ Peta / Daftar Saring│  │ Peta / Daftar Saring│
│                     │  │ ~~ D     [J]   bukit│  │                     │
│ ~~ D       J   bukit│  │ ~~~         P       │  │ ~~ D       J   bukit│
│ ~~~~           P    │  │ . M  ~~~ A          │  │ ~~~~           P    │
│ . M  ~~~   A        │  │ + − ⛶       catatan │  │ . M  ~~~   A        │
│   . ~~~~~           │  ├─────────────────────┤  │   . ~~~~~           │
│                     │  │ Jam Gadang    Tutup │  │                     │
│                     │  │ Kota Bukittinggi    │  │                     │
│                     │  │ Kisah · Perluas     │  │                     │
│ + − ⛶       catatan │  │ Lihat detail  Simpan│  │ + − ⛶       catatan │
└─────────────────────┘  └─────────────────────┘  └─────────────────────┘
```

### 1440×900

```text
Rest       Singgah | Sumatera Barat     Mau singgah ke mana?     Simpanan
           ┌────────────────────────────────────────────────────────────┐
           │ Peta / Daftar   Saring                                     │
           │ ~~~~~        D                 J               bukit       │
           │ ~~~~~~~                                    P               │
           │   . M  ~~~~~~~~~~             A                            │
           │ + − ⛶      Peta ilustrasi · Tidak berskala                 │
           └────────────────────────────────────────────────────────────┘
Selected   Singgah | Sumatera Barat     Mau singgah ke mana?     Simpanan
           ┌─────────────────────────────────────┬──────────────────────┐
           │ Peta / Daftar   Saring              │ Gambar         Tutup │
           │ ~~~~     D         [J]       bukit  │ Kota Bukittinggi     │
           │ ~~~~~~                      P       │ Jam Gadang           │
           │  . M  ~~~~~~~      A                │ Kisah  Lihat petunjuk│
           │ + − ⛶      catatan                  │ Lihat detail   Simpan│
           └─────────────────────────────────────┴──────────────────────┘
Closed     Singgah | Sumatera Barat     Mau singgah ke mana?     Simpanan
           ┌────────────────────────────────────────────────────────────┐
           │ Peta / Daftar   Saring                                     │
           │ ~~~~~        D                 J               bukit       │
           │ ~~~~~~~                                    P               │
           │   . M  ~~~~~~~~~~             A                            │
           │ + − ⛶      Peta ilustrasi · Tidak berskala                 │
           └────────────────────────────────────────────────────────────┘
```

## Framing and legibility

- **Rest.** Fit the full 1600×1000 scene, north up. Keep the ocean-blue left sea (#4C92B8, with shallows near #8FC1C2), offshore Mentawai and layered green right mainland in view. Extend still scenery into spare space. No stretched map, selection or panel. The caption always reads “Peta ilustrasi · Tidak berskala”.
- **Phone.** Allow 156 px for header rows and 56 px for the bottom control strip. Inset the remaining camera rectangle 12 px on each edge, plus device safe areas. At 390×844 with zero insets this leaves 366×608. Dock a 320 px sheet below the controls on selection (366×288 remains). Cap the initial sheet at 40% of height. **Perluas** exposes the full scrollable story while reserving space for the selected miniature, label and controls. Offer **Ringkas** and **Tutup**.
- **Desktop.** Reserve a 72 px header and 64 px each for top and bottom controls. Inset the remaining map by 24 px. A 376 px right panel leaves a 1016×652 safe rectangle at 1440×900. Keep the selected silhouette, ring and label inside it. Recompute using measured controls after resize, larger text or orientation changes. Pan only as far as needed to clear obstructions.
- **Controls.** Give each button a visible label or accessible Indonesian name, including **Perbesar**, **Perkecil** and **Lihat seluruh peta**. Minimum 44×44 CSS px, with 8 px between separate targets. Preserve browser zoom. Use rounded sans text, paper labels (#FAF8F1), evergreen ink (#193F38) and ocean controls (#1C6085), with paper on ocean for the primary action. Reserve terracotta (#C67959) for small painted details. Check contrast over the busiest terrain. These values replace the Phase 01 indigo, blue and gold.
- **Zoomed region.** Enlarge scenery around the gesture, keep HTML text readable and reveal eligible children. Place labels in order of selected, focused, featured, then stable ID. Try below, above, right, left against measured target and control bounds. Keep the active label clear. First compact or wrap labels to retain the featured objects. From Phase 04 combine remaining conflicts as a named count button, e.g. “Agam · 2 tempat”. Activate to frame the group, then offer its list at maximum zoom. Keep every result accessible in **Daftar**.

## Visual style from Phase 01A

Phase 02 paints the explorer in the same hand as the province cover. The [map concept](../../Singgah_%20Illustrated%20West%20Sumatra%20travel%20atlas.png) still governs composition, anchors and relative positions. Only its saturated color is superseded.

- **Paint.** Dry gouache on ivory paper, visible grain, rounded leaf masses and soft slopes. No outlines, faceted polygons, lime or cyan. Morning light from the upper left on every object.
- **Depth.** Powder-blue ridges behind sage middle ground behind forest-green foreground. Contrast rises toward the viewer. Reserve the darkest values for the nearest foliage, thatch and rocks.
- **Water.** Pale at the horizon, ocean blue in the middle, deeper toward the viewer, blue-green in the shallows. Wave glints stay sparse and still.
- **Tokens.** Interface colors live in `src/styles/tokens.css`. The same paint values are in `art/brush.js`.
- **Boundary.** The province cover is one flat, static painting. It has no layers to select. Phase 02 needs separate scenery planes and separate objects as listed in the [draw order](assets.md#draw-order-and-exports). Never cut hotspots out of the cover.

All motion rules below are unchanged. Nothing moves before an explicit activation.

## First Jam Gadang selection

Normal motion in Phase 03. Times run from a single click, tap, Enter or Space. Hover and focus add an immediate outline only. A drag or pinch cancels tap recognition.

| Elapsed | Visible response |
| --- | --- |
| 0–100 ms | Remember the view and invoking control. Show a static ocean ring with a paper halo and a dark label. Make the title, region and actions available immediately. |
| 0–220 ms | Reveal the sheet or panel while the camera moves. Keep the tower visible. |
| 0–420 ms | If needed, shift the camera into the free rectangle. Skip movement if already clear. |
| 100–450 ms | Swing one clock hand from its resting angle around the dial hub. |
| 450–850 ms | Return the hand once. All motion ends by 900 ms. Keep the selection. |

**Lihat petunjuk** separately reveals a drawn close-up and the text “Angka empat ditulis IIII.” Require the [editorial check](assets.md#demo) first. No clock replay.

## Recovery and alternatives

- **Dismiss.** Another selection cancels the old response and replaces the preview. **Tutup**, Escape or Back from an in-app preview restores the pre-selection camera, filters, view and focus without scrolling. Keep a visible close button and keyboard access to both panel and map. If the trigger disappeared, focus the matching list item or view switch. Use [history rules](architecture.md#navigation-and-state) for fresh links.
- **Daftar.** Show the same names, regions, preview controls and real detail links. Retain the query on switching. Empty results show “Tidak ada tempat yang cocok.” and **Hapus filter**, which clears query and filters. An empty area explains that individual destinations are pending.
- **Reduced motion.** Apply final framing, emphasis and panel immediately, with a still dial and readable hint. On tab hide cancel effects and settle. Never resume on return or reload.
- **Art failure.** Keep the list and links visible. Offer “Peta belum bisa dimuat.” and **Muat ulang peta** for failed artwork. The HTML list works even without hydration.

## Idle test

Future Phase 03 runtime check at both sketch sizes. Run with pointer or touch, then keyboard, then repeat with reduced motion.

1. After the first stable render of the plain explorer, record **10 seconds** without input. Expect no selection or panel.
2. Activate Jam Gadang once. Count one response (zero animated effects with reduced motion). Wait for the last effect to finish. Record another **10 seconds** without input, keeping the panel open.
3. Within each window compare start, midpoint and end screenshots, camera transform, label bounds, hand angle, boats, clouds, birds and water. Expect zero changes. Inspect the full performance trace, active browser animations and SVG effects for loops, recurring frame callbacks or repaints. Save traces, screenshots and timings. Check drag, reload and tab return separately for zero replay.
