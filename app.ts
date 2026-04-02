// app.ts
// ========== TYPE DEFINITIONS ==========
interface ISong {
    id: number;
    title: string;
    artist: string;
    album: string;
    genre: string;
    duration: string;
    favorite: boolean;
    playCount: number;
}

interface IPlaylist {
    name: string;
    songList: ISong[];
    createdDate: string;
    songCount: number;
}

type SortKey = 'title' | 'artist' | 'duration' | 'playCount';
type GenreEmojiMap = Record<string, string>;

// ========== SONG CLASS ==========
class Song implements ISong {
    constructor(
        public id: number,
        public title: string,
        public artist: string,
        public album: string,
        public genre: string,
        public duration: string,
        public favorite: boolean,
        public playCount: number
    ) {}
}

// ========== PLAYLIST CLASS ==========
class Playlist implements IPlaylist {
    public createdDate: string;
    public songCount: number;
    
    constructor(
        public name: string,
        public songList: Song[]
    ) {
        this.createdDate = new Date().toISOString().split('T')[0];
        this.songCount = songList.length;
    }
}

// ========== MOCK DATA ==========
const songsData: Song[] = [
    new Song(1, "Midnight Echoes", "Aurora Waves", "Nocturnal", "Electronic", "3:42", false, 128),
    new Song(2, "Starlight Drive", "Neon Pulse", "Drive Tales", "Synthwave", "4:10", true, 342),
    new Song(3, "Whispering Pines", "Timber & Soul", "Forest Hymns", "Folk", "3:28", false, 57),
    new Song(4, "Electric Dreams", "Aurora Waves", "Cyber Soul", "Electronic", "5:01", true, 203),
    new Song(5, "Neon Tears", "Neon Pulse", "Drive Tales", "Synthwave", "3:55", false, 98),
    new Song(6, "Acoustic Rain", "The Woodlands", "Open Skies", "Acoustic", "2:58", false, 44),
    new Song(7, "Funk Odyssey", "Funky Grooves", "Retro Nights", "Funk", "4:22", true, 211),
    new Song(8, "Jazz After Dark", "Miles Blue", "Midnight Jazz", "Jazz", "5:30", false, 87),
    new Song(9, "Lofi Rainy Day", "Chill Beats", "Cozy Tapes", "Lo-fi", "3:15", false, 163),
    new Song(10, "Galactic Funk", "Funky Grooves", "Space Boogie", "Funk", "4:48", false, 99),
    new Song(11, "Rock Revolution", "Steel Wolves", "Rising", "Rock", "4:02", true, 276),
    new Song(12, "Soft Piano", "Elena Keys", "Reflections", "Classical", "3:20", false, 112),
    new Song(13, "Summer Breeze", "Ocean Drive", "Coastal Vibes", "Pop", "3:45", false, 67),
    new Song(14, "Urban Nights", "Metro Beats", "City Lights", "Hip Hop", "4:15", true, 189)
];

const mainPlaylist: Playlist = new Playlist("Ultimate Vibes", songsData);

// ========== APPLICATION STATE ==========
let currentFilteredSongs: Song[] = [...mainPlaylist.songList];
let currentPlayingSong: Song | null = null;
let recentlyPlayed: Song[] = []; // Fixed tuple of max 5 songs

// DOM Elements
const gridContainer = document.getElementById('playlistGrid') as HTMLDivElement;
const genreFilter = document.getElementById('genreFilter') as HTMLSelectElement;
const artistFilter = document.getElementById('artistFilter') as HTMLSelectElement;
const searchInput = document.getElementById('searchInput') as HTMLInputElement;
const resetBtn = document.getElementById('resetFilters') as HTMLButtonElement;
const npTitle = document.getElementById('npTitle') as HTMLHeadingElement;
const npArtist = document.getElementById('npArtist') as HTMLParagraphElement;
const npAlbum = document.getElementById('npAlbum') as HTMLParagraphElement;
const npCover = document.getElementById('npCover') as HTMLDivElement;
const audioPlayer = document.getElementById('audioPlayer') as HTMLAudioElement;
const recentList = document.getElementById('recentList') as HTMLDivElement;
const statsDisplay = document.getElementById('statsDisplay') as HTMLDivElement;

// ========== HELPER FUNCTIONS ==========
function durationToSeconds(duration: string): number {
    const parts = duration.split(':').map(Number);
    if (parts.length === 2) {
        return parts[0] * 60 + parts[1];
    }
    return 0;
}

// ========== FILTER FUNCTIONS ==========
function applyAllFilters(): void {
    let filtered: Song[] = [...mainPlaylist.songList];
    
    const genre = genreFilter.value;
    const artist = artistFilter.value;
    const search = searchInput.value.toLowerCase();
    
    if (genre !== 'all') {
        filtered = filtered.filter(song => song.genre === genre);
    }
    if (artist !== 'all') {
        filtered = filtered.filter(song => song.artist === artist);
    }
    if (search) {
        filtered = filtered.filter(song => 
            song.title.toLowerCase().includes(search) ||
            song.artist.toLowerCase().includes(search) ||
            song.album.toLowerCase().includes(search)
        );
    }
    
    currentFilteredSongs = filtered;
    statsDisplay.innerText = `🎵 ${currentFilteredSongs.length} / ${mainPlaylist.songList.length} songs`;
    renderPlaylist();
}

// ========== SORT FUNCTIONS ==========
function sortByKey(songs: Song[], key: SortKey, ascending: boolean = true): Song[] {
    return [...songs].sort((a, b) => {
        let aVal: string | number = a[key];
        let bVal: string | number = b[key];
        
        if (key === 'duration') {
            aVal = durationToSeconds(a.duration);
            bVal = durationToSeconds(b.duration);
        }
        
        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = (bVal as string).toLowerCase();
        }
        
        if (aVal < bVal) return ascending ? -1 : 1;
        if (aVal > bVal) return ascending ? 1 : -1;
        return 0;
    });
}

function sortSongs(key: SortKey): void {
    currentFilteredSongs = sortByKey(currentFilteredSongs, key, true);
    renderPlaylist();
}

// ========== RECENTLY PLAYED (Fixed Tuple of 5) ==========
function addToRecentlyPlayed(song: Song): void {
    // Remove if already exists
    recentlyPlayed = recentlyPlayed.filter(s => s.id !== song.id);
    // Add to front
    recentlyPlayed.unshift(song);
    // Keep only 5 (fixed tuple)
    if (recentlyPlayed.length > 5) {
        recentlyPlayed = recentlyPlayed.slice(0, 5);
    }
    renderRecentlyPlayed();
}

function renderRecentlyPlayed(): void {
    if (recentlyPlayed.length === 0) {
        recentList.innerHTML = '<div class="recent-item">✨ No recent tracks</div>';
        return;
    }
    
    recentList.innerHTML = recentlyPlayed.map(song => `
        <div class="recent-item" data-id="${song.id}">
            <span>🎵 ${escapeHtml(song.title)}</span>
            <span style="color:#818cf8">${escapeHtml(song.artist)}</span>
        </div>
    `).join('');
    
    // Add click handlers
    document.querySelectorAll('.recent-item').forEach(el => {
        el.addEventListener('click', () => {
            const id = parseInt(el.getAttribute('data-id') || '0');
            const song = mainPlaylist.songList.find(s => s.id === id);
            if (song) playSong(song);
        });
    });
}

// Simple escape helper to prevent XSS
function escapeHtml(str: string): string {
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// ========== PLAYER FUNCTIONS ==========
function playSong(song: Song): void {
    currentPlayingSong = song;
    npTitle.innerText = song.title;
    npArtist.innerText = song.artist;
    npAlbum.innerText = `${song.album} • ${song.duration}`;
    
    // Update cover emoji based on genre
    const genreEmojis: GenreEmojiMap = {
        'Rock': '🎸', 'Jazz': '🎷', 'Electronic': '⚡', 
        'Funk': '🕺', 'Classical': '🎹', 'Pop': '🎤',
        'Hip Hop': '🔥', 'Lo-fi': '☕', 'Acoustic': '🎵',
        'Synthwave': '🌆', 'Folk': '🪕'
    };
    npCover.innerText = genreEmojis[song.genre] || '🎵';
    
    // Increment play count
    song.playCount++;
    
    // Add to recently played (tuple)
    addToRecentlyPlayed(song);
    
    // Simulate audio playback with Web Audio API for demo
    playAudioSimulation();
    
    // Update UI
    renderPlaylist();
    statsDisplay.innerText = `🎵 ${currentFilteredSongs.length} / ${mainPlaylist.songList.length} songs | Now playing: ${song.title}`;
    
    // Reset stats display after 3 seconds
    setTimeout(() => {
        statsDisplay.innerText = `🎵 ${currentFilteredSongs.length} / ${mainPlaylist.songList.length} songs`;
    }, 3000);
}

function playAudioSimulation(): void {
    try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.frequency.value = 440;
        gain.gain.setValueAtTime(0.1, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 2);
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 2);
    } catch (e) {
        console.log("Audio context not supported or needs user interaction");
    }
}

// ========== RENDER PLAYLIST GRID ==========
function renderPlaylist(): void {
    if (!gridContainer) return;
    
    if (currentFilteredSongs.length === 0) {
        gridContainer.innerHTML = '<div style="text-align:center;padding:3rem;color:#9ca3cf;">🎵 No songs found matching your criteria</div>';
        return;
    }
    
    gridContainer.innerHTML = currentFilteredSongs.map(song => `
        <div class="song-card" data-id="${song.id}">
            <div class="cover-placeholder">
                ${song.favorite ? '⭐' : '🎧'}
            </div>
            <div class="song-title">${escapeHtml(song.title)}</div>
            <div class="song-details">
                <span>${escapeHtml(song.artist)}</span>
                <span>${song.duration}</span>
            </div>
            <div class="song-details">
                <span>💿 ${escapeHtml(song.album)}</span>
                <span>🔥 ${song.playCount}</span>
            </div>
            <div style="margin-top: 8px; display: flex; justify-content: space-between; align-items: center;">
                <span class="badge">${escapeHtml(song.genre)}</span>
                <button class="play-song-btn" data-id="${song.id}">▶ Play</button>
            </div>
        </div>
    `).join('');
    
    // Add event listeners to play buttons
    document.querySelectorAll('.play-song-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.getAttribute('data-id') || '0');
            const song = mainPlaylist.songList.find(s => s.id === id);
            if (song) playSong(song);
        });
    });
    
    // Add event listeners to cards
    document.querySelectorAll('.song-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if ((e.target as HTMLElement).classList.contains('play-song-btn')) return;
            const id = parseInt(card.getAttribute('data-id') || '0');
            const song = mainPlaylist.songList.find(s => s.id === id);
            if (song) playSong(song);
        });
    });
}

// ========== POPULATE FILTER DROPDOWNS ==========
function populateFilters(): void {
    // Genre dropdown
    const genres = [...new Set(mainPlaylist.songList.map(s => s.genre))];
    genreFilter.innerHTML = '<option value="all">All Genres</option>' + 
        genres.map(g => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join('');
    
    // Artist dropdown
    const artists = [...new Set(mainPlaylist.songList.map(s => s.artist))];
    artistFilter.innerHTML = '<option value="all">All Artists</option>' + 
        artists.map(a => `<option value="${escapeHtml(a)}">${escapeHtml(a)}</option>`).join('');
}

// ========== RESET FILTERS ==========
function resetFilters(): void {
    genreFilter.value = 'all';
    artistFilter.value = 'all';
    searchInput.value = '';
    applyAllFilters();
}

// ========== EVENT LISTENERS ==========
function bindEventListeners(): void {
    genreFilter.addEventListener('change', applyAllFilters);
    artistFilter.addEventListener('change', applyAllFilters);
    searchInput.addEventListener('input', applyAllFilters);
    resetBtn.addEventListener('click', resetFilters);
    
    document.querySelectorAll('.sort-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const sortKey = btn.getAttribute('data-sort') as SortKey;
            if (sortKey) sortSongs(sortKey);
        });
    });
}

// ========== INITIALIZE APPLICATION ==========
function init(): void {
    populateFilters();
    bindEventListeners();
    applyAllFilters();
    renderRecentlyPlayed();
    statsDisplay.innerText = `🎵 ${mainPlaylist.songList.length} songs loaded`;
}

// Start the application
init();