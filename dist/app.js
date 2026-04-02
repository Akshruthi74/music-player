"use strict";
class Song {
    constructor(id, title, artist, album, genre, duration, favorite, playCount) {
        this.id = id;
        this.title = title;
        this.artist = artist;
        this.album = album;
        this.genre = genre;
        this.duration = duration;
        this.favorite = favorite;
        this.playCount = playCount;
    }
}
class Playlist {
    constructor(name, songList) {
        this.name = name;
        this.songList = songList;
        this.createdDate = new Date().toISOString().split('T')[0];
        this.songCount = songList.length;
    }
}
const songsData = [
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
const mainPlaylist = new Playlist("Ultimate Vibes", songsData);
let currentFilteredSongs = [...mainPlaylist.songList];
let currentPlayingSong = null;
let recentlyPlayed = [];
const gridContainer = document.getElementById('playlistGrid');
const genreFilter = document.getElementById('genreFilter');
const artistFilter = document.getElementById('artistFilter');
const searchInput = document.getElementById('searchInput');
const resetBtn = document.getElementById('resetFilters');
const npTitle = document.getElementById('npTitle');
const npArtist = document.getElementById('npArtist');
const npAlbum = document.getElementById('npAlbum');
const npCover = document.getElementById('npCover');
const audioPlayer = document.getElementById('audioPlayer');
const recentList = document.getElementById('recentList');
const statsDisplay = document.getElementById('statsDisplay');
function durationToSeconds(duration) {
    const parts = duration.split(':').map(Number);
    if (parts.length === 2) {
        return parts[0] * 60 + parts[1];
    }
    return 0;
}
function applyAllFilters() {
    let filtered = [...mainPlaylist.songList];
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
        filtered = filtered.filter(song => song.title.toLowerCase().includes(search) ||
            song.artist.toLowerCase().includes(search) ||
            song.album.toLowerCase().includes(search));
    }
    currentFilteredSongs = filtered;
    statsDisplay.innerText = `🎵 ${currentFilteredSongs.length} / ${mainPlaylist.songList.length} songs`;
    renderPlaylist();
}
function sortByKey(songs, key, ascending = true) {
    return [...songs].sort((a, b) => {
        let aVal = a[key];
        let bVal = b[key];
        if (key === 'duration') {
            aVal = durationToSeconds(a.duration);
            bVal = durationToSeconds(b.duration);
        }
        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }
        if (aVal < bVal)
            return ascending ? -1 : 1;
        if (aVal > bVal)
            return ascending ? 1 : -1;
        return 0;
    });
}
function sortSongs(key) {
    currentFilteredSongs = sortByKey(currentFilteredSongs, key, true);
    renderPlaylist();
}
function addToRecentlyPlayed(song) {
    recentlyPlayed = recentlyPlayed.filter(s => s.id !== song.id);
    recentlyPlayed.unshift(song);
    if (recentlyPlayed.length > 5) {
        recentlyPlayed = recentlyPlayed.slice(0, 5);
    }
    renderRecentlyPlayed();
}
function renderRecentlyPlayed() {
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
    document.querySelectorAll('.recent-item').forEach(el => {
        el.addEventListener('click', () => {
            const id = parseInt(el.getAttribute('data-id') || '0');
            const song = mainPlaylist.songList.find(s => s.id === id);
            if (song)
                playSong(song);
        });
    });
}
function escapeHtml(str) {
    return str.replace(/[&<>]/g, function (m) {
        if (m === '&')
            return '&amp;';
        if (m === '<')
            return '&lt;';
        if (m === '>')
            return '&gt;';
        return m;
    });
}
function playSong(song) {
    currentPlayingSong = song;
    npTitle.innerText = song.title;
    npArtist.innerText = song.artist;
    npAlbum.innerText = `${song.album} • ${song.duration}`;
    const genreEmojis = {
        'Rock': '🎸', 'Jazz': '🎷', 'Electronic': '⚡',
        'Funk': '🕺', 'Classical': '🎹', 'Pop': '🎤',
        'Hip Hop': '🔥', 'Lo-fi': '☕', 'Acoustic': '🎵',
        'Synthwave': '🌆', 'Folk': '🪕'
    };
    npCover.innerText = genreEmojis[song.genre] || '🎵';
    song.playCount++;
    addToRecentlyPlayed(song);
    playAudioSimulation();
    renderPlaylist();
    statsDisplay.innerText = `🎵 ${currentFilteredSongs.length} / ${mainPlaylist.songList.length} songs | Now playing: ${song.title}`;
    setTimeout(() => {
        statsDisplay.innerText = `🎵 ${currentFilteredSongs.length} / ${mainPlaylist.songList.length} songs`;
    }, 3000);
}
function playAudioSimulation() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.frequency.value = 440;
        gain.gain.setValueAtTime(0.1, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 2);
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 2);
    }
    catch (e) {
        console.log("Audio context not supported or needs user interaction");
    }
}
function renderPlaylist() {
    if (!gridContainer)
        return;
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
    document.querySelectorAll('.play-song-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.getAttribute('data-id') || '0');
            const song = mainPlaylist.songList.find(s => s.id === id);
            if (song)
                playSong(song);
        });
    });
    document.querySelectorAll('.song-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.classList.contains('play-song-btn'))
                return;
            const id = parseInt(card.getAttribute('data-id') || '0');
            const song = mainPlaylist.songList.find(s => s.id === id);
            if (song)
                playSong(song);
        });
    });
}
function populateFilters() {
    const genres = [...new Set(mainPlaylist.songList.map(s => s.genre))];
    genreFilter.innerHTML = '<option value="all">All Genres</option>' +
        genres.map(g => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join('');
    const artists = [...new Set(mainPlaylist.songList.map(s => s.artist))];
    artistFilter.innerHTML = '<option value="all">All Artists</option>' +
        artists.map(a => `<option value="${escapeHtml(a)}">${escapeHtml(a)}</option>`).join('');
}
function resetFilters() {
    genreFilter.value = 'all';
    artistFilter.value = 'all';
    searchInput.value = '';
    applyAllFilters();
}
function bindEventListeners() {
    genreFilter.addEventListener('change', applyAllFilters);
    artistFilter.addEventListener('change', applyAllFilters);
    searchInput.addEventListener('input', applyAllFilters);
    resetBtn.addEventListener('click', resetFilters);
    document.querySelectorAll('.sort-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const sortKey = btn.getAttribute('data-sort');
            if (sortKey)
                sortSongs(sortKey);
        });
    });
}
function init() {
    populateFilters();
    bindEventListeners();
    applyAllFilters();
    renderRecentlyPlayed();
    statsDisplay.innerText = `🎵 ${mainPlaylist.songList.length} songs loaded`;
}
init();
