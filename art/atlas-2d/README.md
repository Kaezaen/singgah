# How the pictures were made

A record, not a build step. Nothing here runs during `pnpm build`, and the paths belong to the machine where the scripts ran on 29 December 2026.

| Folder | Makes |
| --- | --- |
| `map/` | Sharpens the two supplied maps with Real-ESRGAN x4plus anime 6B (BSD-3-Clause weights), continues the sky of the phone map by 140 units, gives the five supplied landmarks a soft contact shadow and softer lower rims, traces the shoreline, places the 72 points and exports every file. |
| `cards/` | Models and renders the card pictures, the round windows and the clouds with Blender 5.3.1 (Cycles) and own Python and C++ code. |

The maps and landmarks themselves were supplied by Adit. Their originals carry content credentials that name ChatGPT.
