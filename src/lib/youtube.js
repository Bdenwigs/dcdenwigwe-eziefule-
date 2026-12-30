
const CACHE_TTL_MS = 60 * 60 * 1000;
const cachedByChannel = new Map();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchFeedXml(url) {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/atom+xml, application/xml, text/xml;q=0.9',
      },
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 3600 },
    });

    if (response.ok) {
      return await response.text();
    }

    if (response.status < 500 || attempt === maxAttempts) {
      return null;
    }

    await sleep(attempt * 250);
  }

  return null;
}

export async function fetchYouTubeVideos(channelId) {
  if (!channelId) return [];

  const now = Date.now();
  const cached = cachedByChannel.get(channelId);
  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    return cached.items;
  }

  try {
    const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
    const xml = await fetchFeedXml(url);

    if (!xml) {
      console.warn(`YouTube RSS feed temporarily unavailable for channel ${channelId}.`);
      return cached?.items || [];
    }

    // Simple regex to extract video info from YouTube RSS
    // Note: YouTube RSS is very stable in its format
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
    const videoIdRegex = /<yt:videoId>(.*?)<\/yt:videoId>/;
    const titleRegex = /<title>(.*?)<\/title>/;
    const linkRegex = /<link [^>]*href="(.*?)"/;
    const publishedRegex = /<published>(.*?)<\/published>/;
    const descriptionRegex = /<media:description>([\s\S]*?)<\/media:description>/;

    const items = [];
    let match;

    // Limit to 15 videos to avoid excessive processing
    let count = 0;
    while ((match = entryRegex.exec(xml)) !== null && count < 15) {
      const entry = match[1];
      const videoIdMatch = entry.match(videoIdRegex);
      const videoId = videoIdMatch ? videoIdMatch[1] : null;

      if (videoId) {
        const titleMatch = entry.match(titleRegex);
        const linkMatch = entry.match(linkRegex);
        const publishedMatch = entry.match(publishedRegex);
        const descriptionMatch = entry.match(descriptionRegex);

        items.push({
          id: videoId,
          title: titleMatch ? decodeHTMLEntities(titleMatch[1]) : '',
          link: linkMatch ? linkMatch[1] : `https://www.youtube.com/watch?v=${videoId}`,
          pubDate: publishedMatch ? publishedMatch[1] : '',
          thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          description: descriptionMatch ? decodeHTMLEntities(descriptionMatch[1]) : ''
        });
        count++;
      }
    }

    if (items.length > 0) {
      cachedByChannel.set(channelId, { items, timestamp: now });
    }

    return items;
  } catch (error) {
    console.warn(`YouTube RSS fetch skipped (${error?.message || 'network error'}).`);
    return cached?.items || [];
  }
}

// Basic helper to decode common HTML entities that might appear in titles/descriptions
function decodeHTMLEntities(text) {
  if (!text) return '';
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}
