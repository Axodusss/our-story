// Подключение Telegram Mini App
const tg = window.Telegram.WebApp;

tg.ready();
tg.expand();

// Данные авторизации Telegram
const telegramInitData = tg.initData;

console.log("Telegram запущен:", tg.initDataUnsafe?.user);
console.log("Данные авторизации получены:", Boolean(telegramInitData));
// Проверка пользователя через Supabase
async function authenticateTelegram() {
    if (!telegramInitData) {
        alert("Ошибка: Telegram не передал данные авторизации");
        return;
    }

    try {
        const response = await fetch(
            "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/telegram-auth",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
                },
                body: JSON.stringify({
                    initData: telegramInitData
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            alert("Ошибка авторизации: " + JSON.stringify(result));
            return;
        }

        console.log("Пользователь авторизован:", result.user);
        window.currentTelegramUser = result.user;

    } catch (error) {
        console.error("Ошибка соединения с Supabase:", error);
    }
}

authenticateTelegram();
const relationshipStart = new Date(2026, 10, 26);

function updateCounter() {
    const today = new Date();

    const start = Date.UTC(
        relationshipStart.getFullYear(),
        relationshipStart.getMonth(),
        relationshipStart.getDate()
    );

    const current = Date.UTC(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    );

    const daysTogether = Math.floor(
        (current - start) / 86400000
    ) + 1;

    const counter = document.getElementById("days");
    const description = document.querySelector(".counter-bottom");

    if (daysTogether < 1) {
        counter.textContent = "♡";
        description.textContent = "Наша история скоро начнётся";
        return;
    }

    counter.textContent = daysTogether;

    let word = "дней";

    if (daysTogether % 10 === 1 && daysTogether % 100 !== 11) {
        word = "день";
    } else if (
        [2, 3, 4].includes(daysTogether % 10) &&
        ![12, 13, 14].includes(daysTogether % 100)
    ) {
        word = "дня";
    }

    description.textContent = `${word} счастья ♡`;
}

updateCounter();

function openDays() {
    document.querySelector(".welcome").style.display = "none";
    document.querySelector(".menu").style.display = "none";
    document.querySelector("footer").style.display = "none";

    document.getElementById("daysSection").style.display = "block";
}

function closeDays() {
    document.querySelector(".welcome").style.display = "block";
    document.querySelector(".menu").style.display = "block";
    document.querySelector("footer").style.display = "block";

    document.getElementById("daysSection").style.display = "none";
}



// OUR STORY — СОХРАНЕНИЕ ВОСПОМИНАНИЙ

let memories = [];
let compliments = [];
let editingComplimentId = null;
let feelings = [];
let editingFeelingId = null;
let selectedPhotos = [];
let selectedVideos = [];
let database;

// Открываем локальную базу данных
function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("OurStoryDatabase", 1);

        request.onupgradeneeded = function(event) {
            const db = event.target.result;

            if (!db.objectStoreNames.contains("memories")) {
                db.createObjectStore("memories", {
                    keyPath: "id"
                });
            }
        };

        request.onsuccess = function(event) {
            database = event.target.result;
            resolve(database);
        };

        request.onerror = function() {
            reject(request.error);
        };
    });
}

// Загружаем все воспоминания
function loadMemories() {
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(
            "memories",
            "readonly"
        );

        const store = transaction.objectStore("memories");
        const request = store.getAll();

        request.onsuccess = function() {
            resolve(request.result);
        };

        request.onerror = function() {
            reject(request.error);
        };
    });
}

// Сохраняем воспоминание в базе
function addMemoryToDatabase(memory) {
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(
            "memories",
            "readwrite"
        );

        transaction.objectStore("memories").add(memory);

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
    });
}

// Читаем фотографию
function readPhoto(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);

        reader.readAsDataURL(file);
    });
}
function photoToBase64(dataUrl) {
    return dataUrl.split(",")[1];
}
async function uploadPhoto(memoryId, photoData) {
    const contentType = photoData.match(/^data:(.*?);base64,/)?.[1];

    if (!contentType) {
        throw new Error("Не удалось определить формат фотографии");
    }

    const response = await fetch(
        "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
            },
            body: JSON.stringify({
                initData: telegramInitData,
                action: "photo-upload",
                memory_id: memoryId,
                photo: photoToBase64(photoData),
                content_type: contentType
            })
        }
    );

    const result = await response.json();

    if (!response.ok || !result.photo) {
        throw new Error(result.error || "Не удалось загрузить фотографию");
    }

    return result.photo;
}
// Открываем форму
function openMemoryForm() {
    const form = document.getElementById("memoryForm");

    form.style.display = "block";

    const today = new Date();

    const localDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    const dateInput = document.getElementById("memoryDate");

    dateInput.value = localDate;
    dateInput.min = "2026-09-26";
    dateInput.max = localDate;

    form.scrollIntoView({ behavior: "smooth" });
}

// Закрываем форму
function closeMemoryForm() {
    document.getElementById("memoryForm").style.display = "none";
    document.getElementById("memoryPhotos").value = "";
    document.getElementById("memoryText").value = "";
    document.getElementById("photoPreview").innerHTML = "";

    selectedPhotos = [];
    selectedVideos = [];
}

// Выбираем фотографии и видео в одном поле
document.getElementById("memoryPhotos").addEventListener(
    "change",
    async function() {
        const files = Array.from(this.files);
        const imageFiles = files.filter(file => file.type.startsWith("image/"));
        const videoFiles = files.filter(file =>
            file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v|3gp)$/i.test(file.name)
        );
        const preview = document.getElementById("photoPreview");
        preview.innerHTML = "";
        selectedPhotos = [];
        selectedVideos = [];

        if (imageFiles.length > 6 || videoFiles.length > 3) {
            alert("Можно выбрать максимум 6 фотографий и 3 видео в одном воспоминании ♡");
            this.value = "";
            return;
        }

        if (imageFiles.length + videoFiles.length !== files.length) {
            alert("Поддерживаются только фотографии и видео MP4/WebM.");
            this.value = "";
            return;
        }

        if (imageFiles.some(file => file.size > 8 * 1024 * 1024)) {
            alert("Каждая фотография должна быть меньше 8 МБ.");
            this.value = "";
            return;
        }

        if (videoFiles.some(file => file.size > 200 * 1024 * 1024)) {
            alert("Исходное видео должно быть меньше 200 МБ.");
            this.value = "";
            return;
        }

        try {
            selectedPhotos = await Promise.all(imageFiles.map(file => readPhoto(file)));
            selectedVideos = videoFiles;
            let imageIndex = 0;

            files.forEach(file => {
                if (file.type.startsWith("image/")) {
                    const img = document.createElement("img");
                    img.src = selectedPhotos[imageIndex++];
                    img.alt = "Предпросмотр фотографии";
                    preview.appendChild(img);
                } else {
                    const video = document.createElement("video");
                    video.src = URL.createObjectURL(file);
                    video.controls = true;
                    video.playsInline = true;
                    video.preload = "metadata";
                    video.className = "memory-video-preview";
                    preview.appendChild(video);

                    const info = document.createElement("p");
                    info.textContent = file.name + " — " + (file.size / 1024 / 1024).toFixed(1) + " МБ";
                    preview.appendChild(info);
                }
            });
        } catch (error) {
            alert("Не удалось подготовить выбранные файлы.");
            selectedPhotos = [];
            selectedVideos = [];
        }
    }
);

// Сохраняем воспоминание в базе
function addMemoryToDatabase(memory) {
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(
            "memories",
            "readwrite"
        );

        transaction.objectStore("memories").add(memory);

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
    });
}

// Читаем фотографию
function readPhoto(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);

        reader.readAsDataURL(file);
    });
}
function photoToBase64(dataUrl) {
    return dataUrl.split(",")[1];
}
async function uploadPhoto(memoryId, photoData) {
    const contentType = photoData.match(/^data:(.*?);base64,/)?.[1];

    if (!contentType) {
        throw new Error("Не удалось определить формат фотографии");
    }

    const response = await fetch(
        "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
            },
            body: JSON.stringify({
                initData: telegramInitData,
                action: "photo-upload",
                memory_id: memoryId,
                photo: photoToBase64(photoData),
                content_type: contentType
            })
        }
    );

    const result = await response.json();

    if (!response.ok || !result.photo) {
        throw new Error(result.error || "Не удалось загрузить фотографию");
    }

    return result.photo;
}
const VIDEO_LIMIT_BYTES = 50 * 1000 * 1000;
const VIDEO_TARGET_BYTES = 47 * 1000 * 1000;
let ffmpegInstance = null;
let ffmpegLoading = null;

function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
        const existing = document.querySelector('script[data-library-src="' + src + '"]');
        if (existing) {
            if (existing.dataset.loaded === "true") return resolve();
            existing.addEventListener("load", resolve, { once: true });
            existing.addEventListener("error", reject, { once: true });
            return;
        }
        const script = document.createElement("script");
        script.src = src;
        script.async = true;
        script.dataset.librarySrc = src;
        script.onload = () => { script.dataset.loaded = "true"; resolve(); };
        script.onerror = () => { script.remove(); reject(new Error("Не удалось загрузить библиотеку сжатия видео")); };
        document.head.appendChild(script);
    });
}

async function getVideoCompressor() {
    if (ffmpegInstance && ffmpegInstance.isLoaded()) return ffmpegInstance;
    if (ffmpegLoading) return ffmpegLoading;

    ffmpegLoading = (async () => {
        const libraryUrl = "https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.11.6/dist/ffmpeg.min.js";
        await loadScriptOnce(libraryUrl);
        if (!window.FFmpeg || !window.FFmpeg.createFFmpeg || !window.FFmpeg.fetchFile) {
            throw new Error("Библиотека сжатия видео недоступна в этом браузере");
        }
        const ffmpeg = window.FFmpeg.createFFmpeg({
            log: false,
            mainName: "main",
            corePath: "https://cdn.jsdelivr.net/npm/@ffmpeg/core-st@0.11.1/dist/ffmpeg-core.js"
        });
        await ffmpeg.load();
        ffmpegInstance = ffmpeg;
        return ffmpeg;
    })();

    try { return await ffmpegLoading; }
    finally { ffmpegLoading = null; }
}

function getVideoDuration(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const video = document.createElement("video");
        video.preload = "metadata";
        video.onloadedmetadata = () => {
            const duration = video.duration;
            URL.revokeObjectURL(url);
            if (!Number.isFinite(duration) || duration <= 0) reject(new Error("Не удалось определить длительность видео"));
            else resolve(duration);
        };
        video.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("Не удалось прочитать исходное видео"));
        };
        video.src = url;
    });
}

async function compressVideoIfNeeded(file) {
    const extension = (file.name.match(/\.([^.]+)$/)?.[1] || "").toLowerCase();
    const isMov = file.type === "video/quicktime" || extension === "mov";
    const isMp4 = file.type === "video/mp4" || extension === "mp4";
    const isWebm = file.type === "video/webm" || extension === "webm";
    const needsCompression = file.size > VIDEO_LIMIT_BYTES;

    // MOV, MP4 и WebM до 50 МБ отправляем напрямую, без перекодирования.
    if (!needsCompression && (isMov || isMp4 || isWebm)) {
        const contentType = isMov ? "video/quicktime" : isWebm ? "video/webm" : "video/mp4";
        if (file.type === contentType) return file;
        return new File([file], file.name, {
            type: contentType,
            lastModified: file.lastModified || Date.now()
        });
    }

    if (!isMov && !isMp4 && !isWebm) {
        throw new Error("Поддерживаются видео MOV, MP4 и WebM.");
    }

    const duration = await getVideoDuration(file);
    const ffmpeg = await getVideoCompressor();
    const stamp = Date.now();
    const inputExtension = isMov ? "mov" : isWebm ? "webm" : "mp4";
    const inputName = "memory_input_" + stamp + "." + inputExtension;
    const outputName = "memory_output_" + stamp + ".mp4";

    try {
        ffmpeg.FS("writeFile", inputName, await window.FFmpeg.fetchFile(file));

        let videoBitrate = Math.max(
            180000,
            Math.floor((VIDEO_TARGET_BYTES * 8 / duration - 96000) * 0.92)
        );

        for (let attempt = 0; attempt < 4; attempt++) {
            try { ffmpeg.FS("unlink", outputName); } catch (_) {}
            await ffmpeg.run(
                "-i", inputName,
                "-map", "0:v:0",
                "-map", "0:a?",
                "-c:v", "libx264",
                "-preset", "ultrafast",
                "-pix_fmt", "yuv420p",
                "-b:v", String(videoBitrate),
                "-maxrate", String(videoBitrate),
                "-bufsize", String(videoBitrate * 2),
                "-c:a", "aac",
                "-b:a", "96k",
                "-movflags", "+faststart",
                outputName
            );

            const outputData = ffmpeg.FS("readFile", outputName);
            if (outputData.length <= VIDEO_TARGET_BYTES) {
                const baseName = file.name.replace(/\.[^.]+$/, "") || "video";
                return new File([outputData], baseName + ".mp4", {
                    type: "video/mp4",
                    lastModified: Date.now()
                });
            }

            videoBitrate = Math.floor(videoBitrate * (VIDEO_TARGET_BYTES / outputData.length) * 0.85);
            if (videoBitrate < 180000) break;
        }

        throw new Error("Не удалось подготовить видео размером до 50 МБ. Попробуй выбрать видео покороче или с меньшим разрешением.");
    } catch (error) {
        if (error && /memory|allocation|out of memory|abort/i.test(error.message || "")) {
            throw new Error("Устройство не справилось с обработкой этого видео. Попробуй видео меньшего размера.");
        }
        throw error;
    } finally {
        try { ffmpeg.FS("unlink", inputName); } catch (_) {}
        try { ffmpeg.FS("unlink", outputName); } catch (_) {}
    }
}
async function loadTusClient() {
    if (window.tus && window.tus.Upload) return window.tus;

    const libraryUrls = [
        "https://cdn.jsdelivr.net/npm/tus-js-client@4.3.1/dist/tus.min.js",
        "https://unpkg.com/tus-js-client@4.3.1/dist/tus.min.js"
    ];

    for (const url of libraryUrls) {
        try {
            await loadScriptOnce(url);
            if (window.tus && window.tus.Upload) return window.tus;
        } catch (error) {
            console.warn("Не удалось загрузить tus-js-client:", url, error);
        }
    }

    throw new Error("Не удалось загрузить библиотеку загрузки видео. Проверь подключение к интернету и попробуй ещё раз.");
}

async function uploadVideo(file, memoryId) {
    if (!["video/mp4", "video/webm", "video/quicktime"].includes(file.type)) {
        throw new Error("Поддерживаются видео MOV, MP4 и WebM.");
    }
    if (file.size > VIDEO_LIMIT_BYTES) {
        throw new Error("Подготовленное видео превышает лимит хранилища 50 МБ.");
    }

    const tus = await loadTusClient();

    const tokenResponse = await fetch(
        "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
            },
            body: JSON.stringify({
                initData: telegramInitData,
                action: "video-upload-token",
                memory_id: memoryId,
                content_type: file.type
            })
        }
    );

    const tokenResult = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenResult.token || !tokenResult.storage_path) {
        throw new Error(tokenResult.error || "Не удалось подготовить загрузку видео");
    }

    await new Promise((resolve, reject) => {
        const upload = new tus.Upload(file, {
            endpoint: "https://uhuhdjgddgjfwedyhdbu.storage.supabase.co/storage/v1/upload/resumable/sign",
            headers: {
                "x-signature": tokenResult.token
            },
            metadata: {
                bucketName: "memory-photos",
                objectName: tokenResult.storage_path,
                contentType: file.type,
                cacheControl: "3600"
            },
            chunkSize: 6 * 1024 * 1024,
            retryDelays: [0, 3000, 5000, 10000, 20000],
            onError: reject,
            onSuccess: resolve
        });

        upload.start();
    });

    const registerResponse = await fetch(
        "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
            },
            body: JSON.stringify({
                initData: telegramInitData,
                action: "video-register",
                memory_id: memoryId,
                storage_path: tokenResult.storage_path,
                content_type: file.type
            })
        }
    );

    const registerResult = await registerResponse.json();

    if (!registerResponse.ok || !registerResult.video) {
        throw new Error(registerResult.error || "Видео загрузилось, но не удалось сохранить его в воспоминании");
    }

    return registerResult.video;
}

// Открываем форму
function openMemoryForm() {
    const form = document.getElementById("memoryForm");

    form.style.display = "block";

    const today = new Date();

    const localDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    const dateInput = document.getElementById("memoryDate");

    dateInput.value = localDate;
    dateInput.min = "2026-09-26";
    dateInput.max = localDate;

    form.scrollIntoView({ behavior: "smooth" });
}

// Закрываем форму
function closeMemoryForm() {
    document.getElementById("memoryForm").style.display = "none";
    document.getElementById("memoryPhotos").value = "";
    document.getElementById("memoryText").value = "";
    document.getElementById("photoPreview").innerHTML = "";

    selectedPhotos = [];
    selectedVideos = [];
}

// Сохраняем воспоминание
async function saveMemory() {
    const date = document.getElementById("memoryDate").value;
    const text = document.getElementById("memoryText").value.trim();

    const selectedType = document.querySelector(
        'input[name="dayType"]:checked'
    );

    if (!date) {
        alert("Выбери дату воспоминания ♡");
        return;
    }

    if (!selectedType) {
        alert("Выбери тип дня.");
        return;
    }

    if (!text && selectedPhotos.length === 0 && selectedVideos.length === 0) {
        alert("Добавь фотографию, видео или напиши пару слов!");
        return;
    }

    try {
        const response = await fetch(
            "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
                },
                body: JSON.stringify({
                    initData: telegramInitData,
                    action: "create",
                    memory: {
                        memory_date: date,
                        day_type: selectedType.value,
                        description: text
                    }
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.memory) {
            throw new Error(result.error || "Ошибка создания воспоминания");
        }

        const memory = {
    id: result.memory.id,
    date: result.memory.memory_date,
    type: result.memory.day_type,
    text: result.memory.description || "",
    photos: []
};

for (const photoData of selectedPhotos) {
    const uploadedPhoto = await uploadPhoto(memory.id, photoData);
    memory.photos.push(uploadedPhoto);
}

for (const videoFile of selectedVideos) {
    const preparedVideo = await compressVideoIfNeeded(videoFile);
    if (preparedVideo.size > VIDEO_LIMIT_BYTES) {
        throw new Error("Видео должно быть не больше 50 МБ после сжатия.");
    }
    const uploadedVideo = await uploadVideo(preparedVideo, memory.id);
    memory.photos.push(uploadedVideo);
}

// Уведомляем второго участника только после успешной загрузки всех медиа
try {
    const notificationResponse = await fetch(
        "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
            },
            body: JSON.stringify({
                initData: telegramInitData,
                action: "memory-notify",
                memory_id: memory.id
            })
        }
    );

    const notificationResult = await notificationResponse.json();

    if (!notificationResponse.ok) {
        console.error("Ошибка уведомления:", notificationResult);
    }
} catch (notificationError) {
    console.error("Не удалось отправить уведомление:", notificationError);
}

memories.push(memory);
renderMemories();
closeMemoryForm();

alert("Воспоминание сохранено! ♡");

    } catch (error) {
        console.error("Ошибка сохранения:", error);
        alert("Не удалось сохранить воспоминание: " + error.message);
    }
}

// Отображаем воспоминания
function renderMemories() {
    const list = document.getElementById("memoriesList");
    list.innerHTML = "";

    if (memories.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <div>🌷</div>
                <h3>Здесь пока пусто</h3>
                <p>Самое время сохранить ваше первое воспоминание!</p>
            </div>
        `;
        return;
    }

    const sortedMemories = [...memories].sort(
        (a, b) => b.date.localeCompare(a.date)
    );

    sortedMemories.forEach(memory => {
        const card = document.createElement("div");
        card.className = "memory-card";

        const title = document.createElement("h3");

        const formattedDate = new Date(
            memory.date + "T12:00:00"
        ).toLocaleDateString("ru-RU");

        title.textContent =
            (memory.type === "together" ? "💕 Вместе — " : "💌 Не виделись — ") +
            formattedDate;

        card.appendChild(title);

        if (memory.text) {
            const paragraph = document.createElement("p");
            paragraph.textContent = memory.text;
            card.appendChild(paragraph);
        }

        memory.photos.forEach(media => {
            const mediaUrl = typeof media === "string" ? media : media.url;
            if (media.media_type === "video") {
                const video = document.createElement("video");
                video.src = mediaUrl;
                video.controls = true;
                video.playsInline = true;
                video.preload = "metadata";
                video.className = "memory-video";
                card.appendChild(video);
            } else {
                const img = document.createElement("img");
                img.src = mediaUrl;
                img.alt = "Наше воспоминание";
                card.appendChild(img);
            }
        });

        const actions = document.createElement("div");
actions.className = "memory-actions";

const editButton = document.createElement("button");
editButton.className = "edit-memory-button";
editButton.textContent = "✏️ Изменить";

editButton.addEventListener("click", () => {
    editMemory(memory.id);
});

const deleteButton = document.createElement("button");
deleteButton.className = "delete-memory-button";
deleteButton.textContent = "🗑️ Удалить";

deleteButton.addEventListener("click", () => {
    deleteMemory(memory.id);
});

actions.appendChild(editButton);
actions.appendChild(deleteButton);

card.appendChild(actions);
list.appendChild(card);
    });
}

// Загружаем сохранённые данные при запуске
// Загружаем воспоминания из Supabase
async function initializeMemories() {
    try {
        const response = await fetch(
            "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
                },
                body: JSON.stringify({
                    initData: telegramInitData,
                    action: "list"
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.memories) {
            throw new Error(
                result.error || "Не удалось загрузить воспоминания"
            );
        }

        memories = result.memories.map(memory => ({
            id: memory.id,
            date: memory.memory_date,
            type: memory.day_type,
            text: memory.description || "",
            photos: memory.photos || []
        }));

        renderMemories();

        console.log("Облачные воспоминания загружены:", memories);

    } catch (error) {
        console.error("Ошибка загрузки воспоминаний:", error);
        alert("Не удалось загрузить воспоминания из облака.");
    }
}
initializeMemories();

async function editMemory(id) {
    const memory = memories.find(item => item.id === id);

    if (!memory) return;

    const newText = prompt(
        "Измени описание воспоминания:",
        memory.text
    );

    if (newText === null) return;

    try {
        const response = await fetch(
            "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
                },
                body: JSON.stringify({
                    initData: telegramInitData,
                    action: "update",
                    id: memory.id,
                    memory: {
                        memory_date: memory.date,
                        day_type: memory.type,
                        description: newText.trim()
                    }
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.memory) {
            throw new Error(result.error || "Ошибка обновления");
        }

        memory.text = result.memory.description || "";

        renderMemories();
        alert("Воспоминание обновлено! ♡");

    } catch (error) {
        console.error("Ошибка редактирования:", error);
        alert("Не удалось изменить воспоминание: " + error.message);
    }
}

async function deleteMemory(id) {
    const confirmed = confirm(
        "Ты действительно хочешь удалить это воспоминание? ♡"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
                },
                body: JSON.stringify({
                    initData: telegramInitData,
                    action: "delete",
                    id: id
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || "Ошибка удаления");
        }

        memories = memories.filter(item => item.id !== id);

        renderMemories();

        alert("Воспоминание удалено.");

    } catch (error) {
        console.error("Ошибка удаления:", error);
        alert("Не удалось удалить воспоминание: " + error.message);
    }
}

// OUR STORY — КАЛЕНДАРЬ

let calendarDate = new Date();
let selectedCalendarDate = null;

const relationshipDate = new Date(2026, 10, 26);

function openCalendar() {
    document.querySelector(".welcome").style.display = "none";
    document.querySelector(".menu").style.display = "none";
    document.querySelector("footer").style.display = "none";
    document.getElementById("daysSection").style.display = "none";
    document.getElementById("calendarSection").style.display = "block";

    calendarDate = new Date();
    selectedCalendarDate = null;

    renderCalendar();
}

function closeCalendar() {
    document.querySelector(".welcome").style.display = "block";
    document.querySelector(".menu").style.display = "block";
    document.querySelector("footer").style.display = "block";

    document.getElementById("calendarSection").style.display = "none";
}

function openCompliments() {
    document.querySelector(".welcome").style.display = "none";
    document.querySelector(".menu").style.display = "none";
    document.querySelector("footer").style.display = "none";
    document.getElementById("daysSection").style.display = "none";
    document.getElementById("calendarSection").style.display = "none";
    document.getElementById("complimentsSection").style.display = "block";
    loadCompliments();
}

function closeCompliments() {
    document.querySelector(".welcome").style.display = "block";
    document.querySelector(".menu").style.display = "block";
    document.querySelector("footer").style.display = "block";
    document.getElementById("complimentsSection").style.display = "none";
}

function openFeelings() {
    document.querySelector(".welcome").style.display = "none";
    document.querySelector(".menu").style.display = "none";
    document.querySelector("footer").style.display = "none";
    document.getElementById("feelingsSection").style.display = "block";

    loadFeelings();
}

function closeFeelings() {
    document.querySelector(".welcome").style.display = "block";
    document.querySelector(".menu").style.display = "block";
    document.querySelector("footer").style.display = "block";
    document.getElementById("feelingsSection").style.display = "none";
}

function openFeelingForm() {
    document.getElementById("feelingForm").style.display = "block";
}

function closeFeelingForm() {
    document.getElementById("feelingForm").style.display = "none";
    document.getElementById("feelingText").value = "";
    editingFeelingId = null;
}

function openComplimentForm() {
    document.getElementById("complimentForm").style.display = "block";
}

function closeComplimentForm() {
    document.getElementById("complimentForm").style.display = "none";
    document.getElementById("complimentText").value = "";
    editingComplimentId = null;
    document.querySelector("#complimentForm h3").textContent = "Новая открытка 💗";
    document.querySelector("#complimentForm .save-memory-button").textContent = "Сохранить открытку ♡";
}

async function loadCompliments() {
    try {
        const response = await fetch(
            "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
                },
                body: JSON.stringify({
                    initData: telegramInitData,
                    action: "compliments-list"
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Не удалось загрузить открытки");
        }

        compliments = result.compliments || [];
        renderCompliments();

    } catch (error) {
        console.error("Ошибка загрузки открыток:", error);
    }
}

async function loadFeelings() {
    try {
        const response = await fetch(
            "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
                },
                body: JSON.stringify({
                    initData: telegramInitData,
                    action: "feelings-list"
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Не удалось загрузить письма");
        }

        feelings = result.feelings || [];
        renderFeelings();

    } catch (error) {
        console.error("Ошибка загрузки писем:", error);
    }
}

function renderFeelings() {
    const list = document.getElementById("feelingsList");
    list.innerHTML = "";

    if (feelings.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <div>💌</div>
                <h3>Здесь пока пусто</h3>
                <p>Ваши письма будут храниться здесь</p>
            </div>
        `;
        return;
    }

    feelings.forEach((feeling) => {
        const card = document.createElement("div");
        card.className = "feeling-envelope closed";

        const envelope = document.createElement("div");
        envelope.className = "envelope-visual";
        envelope.innerHTML = `
            <div class="envelope-back"></div>
            <div class="envelope-letter"></div>
            <div class="envelope-front"></div>
            <div class="envelope-flap"></div>
        `;

        const cover = document.createElement("div");
        cover.className = "feeling-cover";
        cover.innerHTML = `
            <div class="feeling-envelope-icon">💌</div>
            <h3>Письмо для тебя ♡</h3>
            <p>Нажми, чтобы открыть</p>
        `;

        card.appendChild(envelope);
        card.appendChild(cover);

        card.addEventListener("click", () => {
            if (card.classList.contains("opened")) return;

            card.classList.remove("closed");
            card.classList.add("opened");

            setTimeout(() => {
                openFeelingViewer(feeling);
            }, 850);
        });

        list.appendChild(card);
    });
}

function getSenderName(record) {
    if (record?.sender_name === "Сергей") return "Сергея";
    if (record?.sender_name === "Маша") return "Маши";

    // Fallback until the API returns the stable sender_name field.
    return String(record?.created_by) === String(tg.initDataUnsafe?.user?.id)
        ? "Сергея"
        : "Маши";
}

function formatSentDate(value) {
    if (!value) return "Дата отправки не указана";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Дата отправки не указана";

    return new Intl.DateTimeFormat("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    }).format(date);
}

function openFeelingViewer(feeling) {
    const list = document.getElementById("feelingsList");
    const viewer = document.getElementById("feelingViewer");
    const text = document.getElementById("feelingViewerText");
    const actions = document.getElementById("feelingViewerActions");

    text.textContent = feeling.content;
    actions.innerHTML = "";

    viewer.querySelectorAll(".paper-signature").forEach(signature => signature.remove());

    const signature = document.createElement("div");
    signature.className = "paper-signature";
    signature.innerHTML = `
        <div class="paper-signature-author"></div>
        <div class="paper-signature-date"></div>
    `;
    signature.querySelector(".paper-signature-author").textContent =
        `От ${getSenderName(feeling)} ♡`;
    signature.querySelector(".paper-signature-date").textContent =
        formatSentDate(feeling.created_at || feeling.createdAt || feeling.inserted_at);
    text.insertAdjacentElement("afterend", signature);

    if (String(feeling.created_by) === String(tg.initDataUnsafe?.user?.id)) {
        const editButton = document.createElement("button");
        editButton.textContent = "Изменить ✏️";
        editButton.addEventListener("click", () => {
            closeFeelingViewer();
            editFeeling(feeling);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Удалить 🗑️";
        deleteButton.addEventListener("click", () => {
            deleteFeeling(feeling.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
    }

    list.style.display = "none";
    viewer.style.display = "block";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function closeFeelingViewer() {
    const viewer = document.getElementById("feelingViewer");
    const list = document.getElementById("feelingsList");

    viewer.style.display = "none";
    list.style.display = "grid";

    document.querySelectorAll(".feeling-envelope").forEach(card => {
        card.classList.remove("opened");
        card.classList.add("closed");
    });
}


function renderCompliments() {
    const list = document.getElementById("complimentsList");
    list.innerHTML = "";

    if (compliments.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <div>💗</div>
                <h3>Здесь пока пусто</h3>
                <p>Скоро здесь появятся ваши открытки</p>
            </div>
        `;
        return;
    }

    compliments.forEach((compliment) => {
        const card = document.createElement("div");
        card.className = "compliment-card";

        card.innerHTML = `
            <div class="compliment-card-inner">
                <div class="compliment-card-heart">♡</div>
                <div class="compliment-card-title">Для тебя</div>
                <div class="compliment-card-subtitle">Нажми, чтобы открыть</div>
            </div>
        `;

        card.addEventListener("click", () => {
            if (card.classList.contains("opening")) return;

            card.classList.add("opening");

            setTimeout(() => {
                openComplimentViewer(compliment);
                card.classList.remove("opening");
            }, 750);
        });

        list.appendChild(card);
    });
}

function openComplimentViewer(compliment) {
    const list = document.getElementById("complimentsList");
    const viewer = document.getElementById("complimentViewer");
    const text = document.getElementById("complimentViewerText");
    const actions = document.getElementById("complimentViewerActions");

    text.textContent = compliment.content;
    actions.innerHTML = "";

    viewer.querySelectorAll(".paper-signature").forEach(signature => signature.remove());

    const signature = document.createElement("div");
    signature.className = "paper-signature";
    signature.innerHTML = `
        <div class="paper-signature-author"></div>
        <div class="paper-signature-date"></div>
    `;
    signature.querySelector(".paper-signature-author").textContent =
        `От ${getSenderName(compliment)} ♡`;
    signature.querySelector(".paper-signature-date").textContent =
        formatSentDate(compliment.created_at || compliment.createdAt || compliment.inserted_at);
    text.insertAdjacentElement("afterend", signature);

    if (String(compliment.created_by) === String(tg.initDataUnsafe?.user?.id)) {
        const editButton = document.createElement("button");
        editButton.textContent = "Изменить ✏️";
        editButton.addEventListener("click", () => {
            closeComplimentViewer();
            editCompliment(compliment);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Удалить 🗑️";
        deleteButton.addEventListener("click", () => {
            deleteCompliment(compliment.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
    }

    list.style.display = "none";
    viewer.style.display = "block";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function closeComplimentViewer() {
    const viewer = document.getElementById("complimentViewer");
    const list = document.getElementById("complimentsList");

    viewer.style.display = "none";
    list.style.display = "grid";

    document.querySelectorAll(".compliment-card").forEach(card => {
        card.classList.remove("opening");
    });
}

async function saveCompliment() {
    const content = document.getElementById("complimentText").value.trim();

    if (!content) {
        alert("Напиши что-нибудь тёплое ♡");
        return;
    }

    const isEditing = Boolean(editingComplimentId);

    try {
        const response = await fetch(
            "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
                },
                body: JSON.stringify({
                    initData: telegramInitData,
                    action: isEditing ? "compliments-update" : "compliments-create",
                    id: editingComplimentId,
                    content: content
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Не удалось сохранить открытку");
        }

        editingComplimentId = null;
        closeComplimentForm();
        await loadCompliments();

        alert(isEditing ? "Открытка изменена! 💗" : "Открытка сохранена! 💗");

    } catch (error) {
        console.error("Ошибка сохранения открытки:", error);
        alert("Не удалось сохранить открытку.");
    }
}

async function saveFeeling() {
    const content = document.getElementById("feelingText").value.trim();

    if (!content) {
        alert("Напиши, что у тебя на душе 💌");
        return;
    }

    const isEditing = Boolean(editingFeelingId);

    try {
        const response = await fetch(
            "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
                },
                body: JSON.stringify({
                    initData: telegramInitData,
                    action: isEditing ? "feelings-update" : "feelings-create",
                    id: editingFeelingId,
                    content: content
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Не удалось сохранить письмо");
        }

        editingFeelingId = null;
        closeFeelingForm();
        await loadFeelings();

        alert(isEditing ? "Письмо изменено! 💌" : "Письмо отправлено! 💗");

    } catch (error) {
        console.error("Ошибка сохранения письма:", error);
        alert("Не удалось сохранить письмо.");
    }
}

function editCompliment(compliment) {
    editingComplimentId = compliment.id;

    document.getElementById("complimentText").value = compliment.content;
    document.getElementById("complimentForm").style.display = "block";

    document.querySelector("#complimentForm h3").textContent = "Изменить открытку 💗";

    document.querySelector("#complimentForm .save-memory-button").textContent = "Сохранить изменения ♡";
}

function editFeeling(feeling) {
    editingFeelingId = feeling.id;

    document.getElementById("feelingText").value = feeling.content;
    document.getElementById("feelingForm").style.display = "block";

    document.querySelector("#feelingForm h3").textContent = "Изменить письмо 💌";

    document.querySelector("#feelingForm .save-memory-button").textContent = "Сохранить изменения ♡";
}

async function deleteCompliment(id) {
    const confirmed = await new Promise((resolve) => {
    tg.showConfirm("Точно удалить эту открытку? 💔", resolve);
    });

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
                },
                body: JSON.stringify({
                    initData: telegramInitData,
                    action: "compliments-delete",
                    id: id
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Не удалось удалить открытку");
        }

        await loadCompliments();
        alert("Открытка удалена 💗");

    } catch (error) {
        console.error("Ошибка удаления открытки:", error);
        alert("Не удалось удалить открытку.");
    }
}

async function deleteFeeling(id) {
    const confirmed = await new Promise((resolve) => {
        tg.showConfirm("Точно удалить это письмо? 💔", resolve);
    });

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            "https://uhuhdjgddgjfwedyhdbu.supabase.co/functions/v1/memories-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": "sb_publishable_wGVjWsQkMkIcv78_dKMqNg_ysP1t35t"
                },
                body: JSON.stringify({
                    initData: telegramInitData,
                    action: "feelings-delete",
                    id: id
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Не удалось удалить письмо");
        }

        await loadFeelings();
        alert("Письмо удалено 💗");

    } catch (error) {
        console.error("Ошибка удаления письма:", error);
        alert("Не удалось удалить письмо.");
    }
}

function changeMonth(direction) {
    calendarDate.setMonth(calendarDate.getMonth() + direction);
    selectedCalendarDate = null;
    renderCalendar();
}

function getDateKey(year, month, day) {
    return [
        year,
        String(month + 1).padStart(2, "0"),
        String(day).padStart(2, "0")
    ].join("-");
}

function renderCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const monthName = calendarDate.toLocaleDateString("ru-RU", {
        month: "long",
        year: "numeric"
    });

    document.getElementById("calendarMonth").textContent =
        monthName.charAt(0).toUpperCase() + monthName.slice(1);

    const container = document.getElementById("calendarDays");
    container.innerHTML = "";

    const firstDay = new Date(year, month, 1).getDay();
    const offset = (firstDay + 6) % 7;

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const firstRelationshipDay = new Date(2026, 8, 26);

    const previousButton = document.querySelector(
        ".calendar-header button:first-child"
    );

    const nextButton = document.querySelector(
        ".calendar-header button:last-child"
    );

    previousButton.disabled =
        year === 2026 && month === 8;

    nextButton.disabled =
        year === today.getFullYear() &&
        month === today.getMonth();

    for (let i = 0; i < offset; i++) {
        const empty = document.createElement("div");
        container.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = getDateKey(year, month, day);

        const date = new Date(year, month, day);
        date.setHours(0, 0, 0, 0);

        const button = document.createElement("button");
        button.className = "calendar-day";
        button.textContent = day;

        const dayMemories = memories.filter(
            memory => memory.date === dateKey
        );

        if (dayMemories.length > 0) {
            const mark = document.createElement("span");
            mark.className = "day-mark";

            mark.textContent = dayMemories.some(
                memory => memory.type === "together"
            ) ? "♥" : "•";

            button.appendChild(mark);
            button.style.color = "#c45e85";
        }

        if (selectedCalendarDate === dateKey) {
            button.classList.add("selected");
        }

        if (date < firstRelationshipDay || date > today) {
            button.disabled = true;
        }

        button.addEventListener("click", () => {
            selectedCalendarDate = dateKey;
            renderCalendar();
            showSelectedDay(dateKey);
        });

        container.appendChild(button);
    }

    if (selectedCalendarDate) {
        showSelectedDay(selectedCalendarDate);
    }
}

function showSelectedDay(dateKey) {
    const container = document.getElementById("selectedDay");

    const dayMemories = memories.filter(
        memory => memory.date === dateKey
    );

    container.innerHTML = "";

    const heading = document.createElement("h3");
    heading.style.color = "#b95e82";
    heading.style.marginBottom = "15px";

    heading.textContent = new Date(
        dateKey + "T12:00:00"
    ).toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    container.appendChild(heading);

    if (dayMemories.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML = `
            <div>🌷</div>
            <h3>Пока нет воспоминаний</h3>
            <p>В этот день ещё нечего вспомнить</p>
        `;

        container.appendChild(empty);
        return;
    }

    dayMemories.forEach(memory => {
        const card = document.createElement("div");
        card.className = "selected-memory";

        const title = document.createElement("h3");

        title.textContent =
            (memory.type === "together" ? "💕 Были вместе" : "💌 Не виделись");

        card.appendChild(title);

        if (memory.text) {
            const paragraph = document.createElement("p");
            paragraph.textContent = memory.text;
            card.appendChild(paragraph);
        }

        memory.photos.forEach(media => {
            const mediaUrl = typeof media === "string" ? media : media.url;
            if (media.media_type === "video") {
                const video = document.createElement("video");
                video.src = mediaUrl;
                video.controls = true;
                video.playsInline = true;
                video.preload = "metadata";
                video.className = "memory-video";
                card.appendChild(video);
            } else {
                const img = document.createElement("img");
                img.src = mediaUrl;
                img.alt = "Фотография воспоминания";
                card.appendChild(img);
            }
        });

        container.appendChild(card);
    });
}
