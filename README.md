# Anna Burgess Portfolio

The celestial design includes a pale lavender-pink light theme, a midnight dark theme, an eight-point star wordmark, and a square portrait. The header's sun/moon button switches themes across the entire site. `theme.js` applies a saved choice before the page paints; otherwise the site follows the device's color preference. Theme colors and responsive layouts live in `style.css`.

Each project has its own `project-<id>.html` page. Project cards link directly to these pages, which include a project brief, design requirements, illustrated explanations, and project documents in one scrolling document. The pages support direct links, refresh, and normal browser Back navigation.

Project content is maintained in `content.json`. After adding a new project ID or changing a project's title or summary, run `node generate-project-pages.cjs` to generate its HTML file and refresh page metadata. Include the generated HTML files when uploading the site.

This version uses a project-based media hierarchy so images and documents can be uploaded to GitHub in small folders instead of replacing one very large `assets` directory.

## Repository layout

```text
index.html
club-projects.html
research-projects.html
class-projects.html
industry-projects.html
personal-projects.html
hobbies.html
content.json
style.css
script.js
Anna_Burgess_Resume.pdf

assets/
  images/
    clubs/
      HURC/
        URC-Rover/
      HUAC-R/
        Forward-Unto-Dawn/
        RocketLink/
        Mojave-Sphinx/
        IREC-10K-COTS/
        L1-Certification/
        Phase-1-Liquid-Rocket/
    research/
      MAHI-Lab/
      Ability-Lab/
    class/
      Yellow-Jacket/
      Nerf-Turret/
      I-Beam-Bridge/
      Egg-Drop/
      Abaqus-Unit-Cell/
      Friction-Backlash-Controller/
      StockSmart/
      Square-Pendulum/
      Heat-Transfer-Ferns/
      Senior-Thesis-Capstone/
      Engineering-Music/
    industry/
      Flex/
        <one folder per Flex project>/
    personal/
      CNC-Plasma-Cutter/
      Vehicle-Restoration/
      Textiles/
    hobbies/
      running/
      hiking-travel/
      rock-climbing/
      biking/
      swimming/
      soccer/

  docs/
    clubs/
      HURC/...
      HUAC-R/...
    research/
      MAHI-Lab/
      Ability-Lab/
    class/
      <same project folders as images>/
    industry/
      Flex/<same project folders>/
    personal/
      <same project folders>/
    hobbies/
      <same hobby folders>/
```

## Adding media

Add a photo only to the folder for that project, then add its exact path to that project's `images` array in `content.json`.

The first path in a project's `images` array is the default project-card cover image; an optional `cardImage` overrides it. Images appear within the narrative according to `overviewImages` and each `deepDive` section's `images` indices.

Example:

```json
"images": [
  "assets/images/class/Yellow-Jacket/cover.jpg",
  "assets/images/class/Yellow-Jacket/cad.jpg",
  "assets/images/class/Yellow-Jacket/testing.jpg"
]
```

Documents work the same way through the project's `attachments` array.

```json
"attachments": [
  ["Project Paper", "assets/docs/class/Yellow-Jacket/Yellow_Jacket_Paper.pdf"],
  ["Presentation", "assets/docs/class/Yellow-Jacket/Yellow_Jacket_Presentation.pdf"]
]
```

Empty folders contain `.gitkeep` files so GitHub will preserve the folder structure before you add media.


## Project deep-dive tabs

Every project can now have its own detailed tabs inside the full-screen project viewer. The existing **Overview** tab automatically shows Description, My Contribution, Outcome, Technical Toolkit, and Project Documents.

Edit the `deepDive` array for any project in `content.json` to add, remove, rename, or reorder narrative sections. Example:

```json
"deepDive": [
  {
    "label": "Prototyping",
    "content": "Write your detailed prototyping story here."
  },
  {
    "label": "CAD Development",
    "content": "Write your CAD-development details here."
  }
]
```

You can use blank lines inside `content` to create multiple paragraphs. Each project can use completely different section names. Yellow Jacket uses Requirements, Concepts & Prototyping; CAD, Analysis & Design Ownership; Manufacturing & Integration; and Testing, Competition & Outcome.


## Image captions
Project image entries use objects with `src` and `caption` fields. The first image is the project-card cover. Each inline figure has a descriptive caption.

Example:
```json
"images": [
  {
    "src": "assets/images/class/Yellow-Jacket/cover.png",
    "caption": ""
  },
  {
    "src": "assets/images/class/Yellow-Jacket/prototype.png",
    "caption": "Early prototype used to validate the tennis-ball collection mechanism."
  }
]
```
Leave `caption` blank if you do not want text under an inline image.


## Project briefs, requirements, and image placement

Every project stores its top-card metadata in `facts`: `status`, `ownership`, `dates`, `dateNote`, and `group`. Skills come from `tags`, and organization comes from `org`. Work periods are taken from the master list or CV; role/internship periods are labeled as such, and undocumented dates are not guessed.

`requirements` is an array of `{ value, label }` objects. The value is displayed as a large callout; use the label to distinguish a design target from an achieved result.

`overviewImages` contains zero-based indices into the project's `images` array. Each `deepDive` section also has an `images` array. Assign every image once, to the explanation where it is useful. Images are inserted between paragraphs, with visible captions and a link to the full-resolution file. For example:

```json
{
  "label": "Prototype development",
  "content": "Explain the mechanism and the decisions illustrated below.",
  "images": [1, 2]
}
```

The homepage skills, certifications, and awards use static grids. Project images use inline figures; there are no carousel controls.

Content expansion draws on `../master_project_list.pdf` (50 pages), the existing project records, and the local resume/CV for documented work periods. Detailed subsystem images are labeled as team context where Anna's ownership was manufacturing, integration, or review. Planned tests and acceptance targets remain distinct from completed results.

Attachment references for three documents absent from the local files are preserved in `pendingAttachments` and displayed as not yet uploaded, rather than as broken download links. Move a reference back to `attachments` when its file is added.

## Shared project images and demo videos

The rocket-test-stand, rover-2425, rover-2526, and BAMF image folders from the local `justaClack3r.github.io` archive are copied into `assets/images/shared-projects/`. Both full-size images and smaller WebP variants are retained. Each imported image stores a caption, dimensions, and a visible credit link to Justice Hickman-Maynard's source project page.

The rover case study groups the 2024–25 and 2025–26 media by subsystem. Six demo videos and their poster images live in `assets/video/shared-projects/`: the five-DoF arm, six-DoF arm bring-up, arm teleoperation, RViz model, rocker drive, and full-rover drive. Project-level `videos` entries hold the file, poster, dimensions, caption, and credit; a narrative section's `videos` array assigns those clips by index. Videos use native controls, preload no video data, and do not autoplay. Download links are available below each clip.

The 800-lbf HRPG stand has its own project page, separate from the later modular-stand concept. BAMF apparatus design is credited to Justice; its modeling, controller, and experiments are identified as shared work. Run `node verify-project-pages.cjs` to check image/video coverage, local files, media metadata, and section links after edits.
