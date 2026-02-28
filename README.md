# Filming Locations – Interactive Story Map

A Mapbox GL JS demo: interactive map of historic filming locations in Burbank, California. Built with React, Vite, and TypeScript. Suited for embedding (e.g. Brilliant Directories) and for adding more locations without redevelopment.

## Run locally

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Set your Mapbox token**

   Copy `.env.example` to `.env` and set your [Mapbox public access token](https://account.mapbox.com/):

   ```bash
   cp .env.example .env
   ```

   Edit `.env`:

   ```
   VITE_MAPBOX_ACCESS_TOKEN=your_mapbox_public_token
   ```

   Do not commit `.env`. Use your own token for production.

3. **Start the dev server**

   ```bash
   npm run dev
   ```

   Open the URL shown (e.g. http://localhost:5173).

## Build

```bash
npm run build
```

Output is in `dist/`. Preview the production build:

```bash
npm run preview
```

## Hosting (live map URL)

To deliver a **hosted live map URL** for the client:

1. Push the project to a Git repository (GitHub, GitLab, or Bitbucket).
2. Sign in to [Vercel](https://vercel.com) and import the repository as a new project.
3. In Project Settings → Environment Variables, add:
   - **Name:** `VITE_MAPBOX_ACCESS_TOKEN`
   - **Value:** your Mapbox public token (the client can use their own token).
4. Deploy. Vercel will build the app and provide a URL (e.g. `https://your-project.vercel.app`).
5. The client receives this URL as the **hosted live map URL** to use in the iframe (see Embedding below).

Alternatively use Netlify, GitHub Pages, or your own server: run `npm run build`, then serve the `dist/` folder. Set the same environment variable in your platform’s build settings.

## Embedding (iframe)

The app is a single-page map with an optional compact header:

- **Normal URL** – Full header with title and movie filter.
- **`?embed=1`** – Compact bar (filter only), for embedding in another site.

Example iframe for your site (e.g. Brilliant Directories “Live Interactive” or Custom HTML):

```html
<iframe
  src="https://your-hosted-map-url?embed=1"
  width="100%"
  height="600"
  frameborder="0"
  title="Filming Locations Map"
></iframe>
```

Replace `https://your-hosted-map-url` with your hosted live map URL (e.g. from Vercel). No backend is required; the map is static files.

### Brilliant Directories integration

To embed the map in a **Live Interactive** or **Custom HTML** page on Brilliant Directories:

1. Open the page where you want the map (or create a new one using a Live Interactive / Custom HTML block).
2. Paste the iframe code below. Use your actual hosted map URL and `?embed=1` for a compact header.

```html
<iframe
  src="https://your-hosted-map-url?embed=1"
  width="100%"
  height="600"
  frameborder="0"
  title="Filming Locations Map"
></iframe>
```

3. Replace `https://your-hosted-map-url` with your live map URL (e.g. `https://your-project.vercel.app`).
4. Adjust `height` if needed (e.g. 500 or 700).
5. Save and publish. The map will load inside your Brilliant Directories page.

## Updating locations

Locations are driven by GeoJSON. To add or edit pins, update the data file; no code changes are needed.

### Data file

- **Path:** `src/data/filming-locations.json`
- **Format:** GeoJSON `FeatureCollection` of **Point** features (stored as `.json` for tooling).

### Schema (each feature)

| Property           | Type   | Description                    |
|--------------------|--------|--------------------------------|
| `locationName`     | string | Display name of the location   |
| `movieTitle`       | string | Film or show title             |
| `releaseYear`      | number | Year of release                |
| `previewImageUrl`  | string | URL of the popup image         |
| `description`      | string | Short text for the popup       |
| `storyPageUrl`     | string | Link for the “Read story” button |
| `movieTag`         | string | Used for filtering (e.g. same as `movieTitle`) |

- **Geometry:** `"type": "Point"`, `"coordinates": [longitude, latitude]` (GeoJSON order).

### Example: adding one location

Add a new object to the `features` array in `src/data/filming-locations.json`:

```json
{
  "type": "Feature",
  "geometry": {
    "type": "Point",
    "coordinates": [-118.32, 34.19]
  },
  "properties": {
    "locationName": "Example Studio",
    "movieTitle": "My Movie",
    "releaseYear": 2020,
    "previewImageUrl": "https://example.com/image.jpg",
    "description": "A short description for the popup.",
    "storyPageUrl": "https://yoursite.com/story-page",
    "movieTag": "My Movie"
  }
}
```

Save the file. In development the map will hot-reload; for production run `npm run build` again.

### Linking to your story pages

Each pin’s **“Read story”** button uses the `storyPageUrl` property. This URL can point to pages managed in **Brilliant Directories** or any CMS. When you add or edit a location, set `storyPageUrl` to the full URL of the corresponding story page. No code change is required—only the GeoJSON (or the API that serves it) needs to be updated when story URLs change. Future CMS integration can replace the static file with an API that returns the same GeoJSON shape.

## Future extensions

This map is designed as a foundation for **walking tours**, **driving tours**, and **tourism initiatives**. It can be extended with:

- **Guided tour routes** – Add GeoJSON `LineString` layers for suggested paths; style them on the map and optionally show turn-by-turn or narrative steps.
- **Time-based or thematic narratives** – Add new data sources and layers (e.g. by era or theme) without replacing the existing locations layer or popups.

The current structure (single locations source, filter, popups) allows new layers and data to be added alongside the existing experience.

## Tech stack

- React 19, Vite 7, TypeScript
- Mapbox GL JS (map, boundary polygon, point layer, popups)
- GeoJSON for boundary (`src/data/burbank-boundary.json`) and locations (`src/data/filming-locations.json`)

## License

Private / demo use. Replace the Mapbox token and location data for your own project.
