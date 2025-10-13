# **App Name**: Web Reaper

## Core Features:

- Website Crawl: Scrape the specified website, including all subpages and linked content. Adhere to the robots.txt file to respect website crawling rules. Generative AI tool that respects crawling rules, assesses the relevance of information to the core topic of the website, and removes any unnecesary content such as GDPR warnings, Cookie disclaimers, Advertisments and Website navigation
- Text Extraction: Extract and refine all text content from the scraped pages, removing HTML tags and scripts, to ensure clean and readable .txt output. Attempt to parse out heading structure. Identify and record linked URLs. Clean website by using the prompt.
- Text Export: Download the scraped content as a single .txt file, preserving text structure and formatting. Creates also a structured document.
- Progress Tracking: Visually track the crawling progress, displaying the number of pages visited and remaining, along with an estimated time to completion. Keeps crawling history. Show percentage of completition. User also sees pages that caused issues (ie timeout or wrong status code).

## Style Guidelines:

- Primary color: Midnight Blue (#2C3E50) to reflect the depth of information gathering.
- Background color: Light Gray (#F0F4F8), providing a clean, non-distracting backdrop.
- Accent color: Electric Blue (#7DF9FF) to highlight key elements like progress bars and call-to-action buttons.
- Body and headline font: 'Inter' sans-serif, for a modern, machined, objective, neutral look; suitable for headlines and body text
- Use minimalist line icons to represent actions such as crawling, exporting, and settings.
- Employ a clean and structured layout to facilitate ease of use. The layout consists of the following components: an URL field to capture the website of the client, and progress bar and textual crawler output in a textfield
- Subtle animations to indicate loading and the completion of tasks, enhancing the user experience without being intrusive.