# NASA Data Explorer

A web application that provides access to various NASA APIs, allowing users to explore astronomical data and imagery.

## Description

NASA Explorer is a React-based web application that interfaces with multiple NASA APIs to deliver space-related content
and data. The application features a modern, space-themed interface with smooth navigation and responsive design.

![hero-showcase](https://github.com/user-attachments/assets/2bddf686-f34d-4838-98d8-c2d0a1f575ac)

## Features

### Currently Implemented

- **APOD (Astronomy Picture of the Day)**: View daily astronomical images and videos with detailed explanations
    - Support for both images and videos
    - High-definition image viewing
    - Automatic aspect ratio detection for optimal display
    - Copyright information display
    - Direct links to HD versions
- **Mars imagery**: Browse Mars-related images by rover, camera and date/sol controls
    - Tries the archived NASA Mars Rover Photos API first
    - Falls back to the official NASA Image and Video Library when the rover endpoint is unavailable
    - Supports pagination, loading states, empty states and local response caching
- **Earth EPIC Gallery**: Explore full-disc Earth imagery captured by DSCOVR's EPIC camera
    - Natural and enhanced imagery collections
    - Timeline viewer with scrubber and autoplay timelapse
    - Natural/enhanced image comparison with split slider
    - Latest captures and date-based browsing with centroid coordinates
    - Available-date index with previous/next navigation
    - API mirror fallback to the official EPIC endpoint when `api.nasa.gov` is rate-limited

### NASA API Opportunities

- **APOD**: daily astronomy storytelling, date search, random galleries and video thumbnails
- **NASA Image and Video Library**: searchable NASA media galleries by query, media type, center and year
- **Asteroids NeoWs**: near-Earth object feeds, asteroid lookup and browse views
- **DONKI**: space weather dashboards for solar flares, CMEs, geomagnetic storms and notifications
- **EPIC**: Earth imagery captured by DSCOVR's Earth Polychromatic Imaging Camera
- **TechTransfer**: searchable NASA patents, software and spinoff technologies

### Planned Features

- **NEO (Near Earth Objects)**: Track asteroids and comets near Earth
- **DONKI Space Weather**: Follow solar flares, CMEs and geomagnetic events

## Tech Stack

- React 18
- React Router DOM
- Vite
- Tailwind CSS
- Lucide React (icons)
