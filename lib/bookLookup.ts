export interface BookData {
  isbn: string;
  title: string;
  authors: string[];
  cover: string;
  categories: string[];
  publisher?: string;
  publishedDate?: string;
}

export async function lookupByISBN(isbn: string): Promise<BookData> {
  // Primary: Google Books API — most comprehensive coverage, no API key required
  try {
    const res = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=isbn:${encodeURIComponent(isbn)}&maxResults=1`
    );
    if (res.ok) {
      const data = await res.json();
      if (data.totalItems > 0 && data.items?.length > 0) {
        const info = data.items[0].volumeInfo;
        return {
          isbn,
          title: info.title || 'Unknown Title',
          authors: info.authors || [],
          cover: (info.imageLinks?.thumbnail || '')
            .replace('http:', 'https:')
            .replace('&edge=curl', '')
            .replace('zoom=1', 'zoom=3'),
          categories: info.categories || [],
          publisher: info.publisher,
          publishedDate: info.publishedDate,
        };
      }
    }
  } catch { /* fall through to Open Library */ }

  // Fallback 2: Open Library
  try {
    const olRes = await fetch(`https://openlibrary.org/isbn/${encodeURIComponent(isbn)}.json`);
    if (olRes.ok) {
      const olData = await olRes.json();

      const authorNames: string[] = [];
      for (const ref of (olData.authors || [])) {
        try {
          const ar = await fetch(`https://openlibrary.org${ref.key}.json`);
          const ad = await ar.json();
          if (ad.name) authorNames.push(ad.name);
        } catch {}
      }

      const coverId = olData.covers?.[0];
      const cover = coverId
        ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
        : `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`;

      return {
        isbn,
        title: olData.title || 'Unknown Title',
        authors: authorNames,
        cover,
        categories: [],
        publisher: olData.publishers?.[0],
      };
    }
  } catch {}

  // Fallback 3: Open Library search (catches Dutch books not indexed by ISBN directly)
  try {
    const searchRes = await fetch(
      `https://openlibrary.org/search.json?isbn=${encodeURIComponent(isbn)}&limit=1`
    );
    if (searchRes.ok) {
      const searchData = await searchRes.json();
      const doc = searchData.docs?.[0];
      if (doc) {
        const coverId = doc.cover_i;
        return {
          isbn,
          title: doc.title || 'Unknown Title',
          authors: doc.author_name || [],
          cover: coverId
            ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
            : `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`,
          categories: doc.subject?.slice(0, 3) || [],
          publisher: doc.publisher?.[0],
          publishedDate: doc.first_publish_year?.toString(),
        };
      }
    }
  } catch {}

  throw new Error(`Book not found for ISBN: ${isbn}`);
}
