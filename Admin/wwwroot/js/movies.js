
(function ($) {
    'use strict';

    // =========================
    // CONFIGURATION
    // =========================

    const API = {
        getMovies: '/Film/GetMovies',
        createOrUpdate: '/Film/CreateOrUpdateMovie',
        del: '/Film/DeleteMovies'
    };

    const PAGE_SIZE = {
        gallery: 80,
        list: 20
    };

    const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
    const MAX_SCENE_LENGTH = 4000;

    let view = 'gallery';
    let page = 1;
    let requestId = 0;

    let editingId = null;
    let currentFilm = null;
    let sceneFilm = null;

    let imageChanged = false;
    let imageRemoved = false;
    let imageReader = null;

    const modal = document.getElementById('filmModal');
    const form = document.getElementById('filmForm');

    const sceneModal = document.getElementById('sceneModal');
    const sceneForm = document.getElementById('sceneForm');


    // =========================
    // COMMON FUNCTIONS
    // =========================

    function asDateInput(value) {
        if (!value) return '';

        const match = String(value).match(/^(\d{4}-\d{2}-\d{2})/);

        if (match) return match[1];

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return '';

        return [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, '0'),
            String(date.getDate()).padStart(2, '0')
        ].join('-');
    }

    function displayDate(value) {
        const date = asDateInput(value);

        if (!date) return '';

        const parts = date.split('-');

        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }


    function parseScenes(value) {
        if (!value) return [];

        if (Array.isArray(value)) return value;

        try {
            const result = JSON.parse(value);

            return Array.isArray(result) ? result : [];

        } catch (error) {
            console.warn('Scene JSON không hợp lệ:', error);
            return [];
        }
    }


    // =========================
    // LOAD DATA
    // =========================

    function fetchPage(currentPage, pageSize) {

        return $.ajax({
            url: API.getMovies,
            method: 'GET',
            dataType: 'json',

            data: {
                page: currentPage,
                pageSize: pageSize,
                searchType: $('#searchType').val(),
                keyword: $('#keyword').val().trim()
            }

        }).then(function (res) {

            return {
                totalRow: Number(res.total || 0),
                rows: Array.isArray(res.rows) ? res.rows : []
            };

        });
    }


    function load() {

        const id = ++requestId;
        const size = PAGE_SIZE[view];

        $('#summary').text('Đang tải dữ liệu...');

        fetchPage(page, size)

            .then(function (result) {

                if (id !== requestId) return;

                const totalPages = Math.max(
                    1,
                    Math.ceil(result.totalRow / size)
                );

                if (page > totalPages) {
                    page = totalPages;
                    load();
                    return;
                }

                render(result.rows);

                renderPager(
                    page,
                    size,
                    result.totalRow
                );

            })

            .catch(function (error) {

                if (id !== requestId) return;

                console.error('GetMovies:', error);

                $('#films').empty();
                $('#summary').text('Không tải được dữ liệu.');

            });
    }


    // =========================
    // PAGINATION
    // =========================

    function pageNumbers(current, total) {

        if (total <= 7) {
            return Array.from(
                { length: total },
                (_, i) => i + 1
            );
        }

        if (current <= 4) {
            return [1, 2, 3, 4, 5, '…', total];
        }

        if (current >= total - 3) {
            return [
                1, '…',
                total - 4,
                total - 3,
                total - 2,
                total - 1,
                total
            ];
        }

        return [
            1, '…',
            current - 1,
            current,
            current + 1,
            '…',
            total
        ];
    }


    function renderPager(currentPage, pageSize, totalRow) {

        const total = Math.ceil(totalRow / pageSize);

        const $pages = $('#pages').empty();

        function addButton(label, target, disabled, active) {

            const $button = $('<button type="button">')
                .text(label)
                .attr('data-page', target)
                .prop('disabled', !!disabled);

            if (active) {
                $button.addClass('active')
                    .attr('aria-current', 'page');
            }

            $pages.append($button);
        }

        if (total > 1) {

            addButton(
                '‹',
                currentPage - 1,
                currentPage === 1,
                false
            );

            pageNumbers(currentPage, total).forEach(function (number) {

                if (number === '…') {
                    $('<span>').text(number).appendTo($pages);
                }
                else {
                    addButton(
                        number,
                        number,
                        false,
                        number === currentPage
                    );
                }

            });

            addButton(
                '›',
                currentPage + 1,
                currentPage === total,
                false
            );
        }

        const from = totalRow
            ? (currentPage - 1) * pageSize + 1
            : 0;

        const to = Math.min(
            currentPage * pageSize,
            totalRow
        );

        $('#summary').text(
            totalRow
                ? `${from}–${to} trong ${totalRow} phim (trang ${currentPage}/${total})`
                : 'Không có phim nào'
        );
    }


    // =========================
    // RENDER FILMS
    // =========================
    function resolveAvatarUrl(avatar) {
        if (!avatar) return '';
        const trimmed = String(avatar).trim();
        if (/^https?:\/\//i.test(trimmed)) return trimmed;

        const cleanPath = trimmed.split('?')[0];
        if (cleanPath.startsWith('/movie-avatars/') || cleanPath.includes('\\') || /^[a-zA-Z]:\\/.test(cleanPath)) {
            const fileName = cleanPath.split(/[/\\]/).pop();
            return '/Film/Avatar?file=' + encodeURIComponent(fileName);
        }

        if (cleanPath.startsWith('/')) return trimmed;
        return '/Film/Avatar?file=' + encodeURIComponent(cleanPath);
    }
    function render(films) {

        const isList = view === 'list';

        const $films = $('#films')
            .attr('class', view)
            .empty();

        if (!films.length) {
            $('<div class="empty-result">')
                .text('Không tìm thấy phim phù hợp.')
                .appendTo($films);
            return;
        }

        films.forEach(function (film) {

            const id = film.id ?? film.Id;
            const title = film.title ?? film.Title ?? '';
            const code = film.code ?? film.Code ?? '';
            const duration = film.duration ?? film.Duration ?? '';
            const avatar = film.avatar ?? film.Avatar ?? '';

            const $cover = $('<div class="cover">');

            $('<div class="fallback">')
                .text(code || title)
                .appendTo($cover);

            if (avatar) {
                const src = resolveAvatarUrl(avatar);
                $('<img>', {
                    alt: title
                })
                    .on('error', function () {
                        $(this).remove();
                    })
                    .attr('src', src)
                    .appendTo($cover);
            }

            if (duration) {
                $('<div class="film-duration">')
                    .text(duration)
                    .appendTo($cover);
            }

            // Title chỉ hiện khi hover vào card
            $('<div class="hover-title">')
                .text(title)
                .appendTo($cover);

            const $info = $('<div class="info">');

            if (code) {
                $('<div class="actor">')
                    .text(code)
                    .appendTo($info);
            }

            if (isList && duration) {
                $('<div class="film-meta">')
                    .text('Thời lượng: ' + duration)
                    .appendTo($info);
            }
            const $deleteBtn = $('<button type="button" class="btn-delete-film">')
                .attr('title', 'Xóa phim')
                .attr('data-id', id)
                .attr('data-code', code)
                .html('&times;');

            $cover.append($deleteBtn);

            $('<article class="film">')
                .attr('data-id', id)
                .attr('title', title)
                .data('filmId', id)
                .append($cover, $info)
                .appendTo($films);
        });
    }
    let isDeletingFilm = false;

    $('#films').on('click', '.btn-delete-film', function (e) {
        e.preventDefault();
        e.stopPropagation(); // Ngăn bubble lên .film để không mở modal edit

        if (isDeletingFilm) return;

        const $btn = $(this);
        const filmId = Number($btn.attr('data-id'));
        const filmCode = $btn.attr('data-code') || '';

        if (!filmId) return;

        $.confirm({
            title: 'Cảnh báo!',
            content: 'Bạn chắc chắn muốn xóa ' + filmCode + '?',
            buttons: {
                formSubmit: {
                    text: 'Xác nhận',
                    btnClass: 'btn btn-primary',
                    action: function () {
                        isDeletingFilm = true;
                        const $card = $btn.closest('.film');
                        $btn.prop('disabled', true);
                        $card.addClass('is-loading');

                        $.ajax({
                            url: '/Film/DeleteMovie',
                            type: 'POST',
                            data: { id: filmId }
                        })
                            .done(function (res) {
                                if (!res || res.status === false) {
                                    base.notification('error', (res && res.message) || 'Không xóa được phim.');
                                    return;
                                }

                                base.notification('success', res.message || 'Xóa thành công');

                                // Nếu đang mở modal đúng phim vừa xóa thì đóng lại
                                if (typeof editingId !== 'undefined' && editingId === filmId && typeof modal !== 'undefined') {
                                    modal.close();
                                }

                                load();
                            })
                            .fail(function (xhr) {
                                console.error('Delete movie failed:', xhr);
                                base.notification('error', 'Lỗi khi gọi Action Delete.');
                            })
                            .always(function () {
                                isDeletingFilm = false;
                                $btn.prop('disabled', false);
                                $card.removeClass('is-loading');
                            });                        
                    }
                },
                cancel: {
                    text: 'Đóng',
                    btnClass: 'btn btn-danger'
                },
            }
        });
    });


    // =========================
    // IMAGE MANAGEMENT
    // =========================

    function cancelImageRead() {

        if (imageReader) {

            imageReader.onload = null;
            imageReader.onerror = null;

            imageReader.abort();

            imageReader = null;
        }

        $('#filmForm [type="submit"]')
            .prop('disabled', false);
    }


    function setImagePreview(src) {

        $('#avatar').val(src || '');

        $('#previewImg')
            .prop('hidden', !src)
            .attr('src', src || '');

        $('#previewEmpty').prop('hidden', !!src);

        $('#removeImage').prop('hidden', !src);
    }


    function resetImageState(avatar) {

        cancelImageRead();

        imageChanged = false;
        imageRemoved = false;

        $('#imageFile').val('');
        $('#changeAvt').val(0);

        setImagePreview(avatar || '');
    }


    $('#imageFile').on('change', function () {

        const file = this.files && this.files[0];

        if (!file) return;

        if (
            !file.type.startsWith('image/') ||
            file.size > MAX_IMAGE_SIZE
        ) {

            alert('Vui lòng chọn file ảnh, tối đa 5MB.');

            this.value = '';

            return;
        }

        cancelImageRead();

        imageChanged = true;
        imageRemoved = false;

        $('#changeAvt').val(1);

        const reader = new FileReader();

        imageReader = reader;

        $('#filmForm [type="submit"]')
            .prop('disabled', true);

        reader.onload = function () {

            if (reader !== imageReader) return;

            // Chỉ preview Base64, không lưu Base64 vào Database.
            $('#previewImg')
                .prop('hidden', false)
                .attr('src', reader.result);

            $('#previewEmpty').prop('hidden', true);

            $('#removeImage').prop('hidden', false);

            imageReader = null;

            $('#filmForm [type="submit"]')
                .prop('disabled', false);
        };

        reader.onerror = function () {

            if (reader !== imageReader) return;

            imageReader = null;

            $('#filmForm [type="submit"]')
                .prop('disabled', false);

            alert('Không đọc được ảnh.');
        };

        reader.readAsDataURL(file);
    });


    $('#removeImage').on('click', function () {

        cancelImageRead();

        $('#imageFile').val('');

        imageChanged = false;
        imageRemoved = true;

        $('#changeAvt').val(1);

        setImagePreview('');
    });


    // =========================
    // ADD / EDIT FILM
    // =========================

    function openFilmModal(film) {

        cancelImageRead();

        form.reset();

        $('#changeAvt').val(0);
        currentFilm = film || null;
        editingId = film ? film.id : null;

        $('#modalTitle').text(
            film ? 'Chỉnh sửa phim' : 'Thêm phim'
        );

        if (film) {

            form.elements.code.value = film.code || '';
            form.elements.title.value = film.title || '';
            form.elements.genres.value = film.genres || '';
            form.elements.studio.value = film.studio || '';
            form.elements.duration.value = film.duration || '';

            form.elements.releaseDate.value =
                asDateInput(film.releaseDate);

            //$('#filmScenePreview').val(
            //    JSON.stringify(parseScenes(film.scene))
            //);
            $('#sceneRows').empty();

            const rawScene = film ? (film.scene ?? film.Scene) : null;
            const scenes = normalizeScenesInput(rawScene);

            if (scenes.length) {
                scenes.forEach(function (scene) {
                    addSceneRow(scene);
                });
            } else {
                addSceneRow();
            }

            updateSceneJsonCount();

        } else {

            $('#filmScenePreview').val('[]');
        }

        resetImageState(film ? resolveAvatarUrl(film.avatar) : '');

        modal.showModal();
    }


    function collectFilmForm() {

        const scenes = collectScenes();
        if (scenes === null) return null;

        const sceneJson = JSON.stringify(scenes);
        if (sceneJson.length > MAX_SCENE_LENGTH) {
            base.notification(
                'error',
                `JSON Scenes có ${sceneJson.length} ký tự, vượt giới hạn ${MAX_SCENE_LENGTH} ký tự.`
            );
            return null;
        }

        return {

            id: editingId,

            code: form.elements.code.value.trim(),

            title: form.elements.title.value.trim(),

            duration: form.elements.duration.value.trim(),

            releaseDate:
                form.elements.releaseDate.value || null,

            studio: form.elements.studio.value.trim(),

            genres: form.elements.genres.value.trim(),

            avatar: $('#avatar').val(),

            scene: sceneJson
        };
    }

    function saveFilm(data) {

        const payload = new FormData();

        Object.keys(data).forEach(function (key) {

            payload.append(
                key,
                data[key] == null ? '' : data[key]
            );
        });

        payload.append(
            'changeAvt',
            $('#changeAvt').val() == 1 ? true : false
        );

        const file = $('#imageFile')[0].files[0];

        if (imageChanged && file) {
            payload.append('imageFile', file);
        }

        return $.ajax({

            url: API.createOrUpdate,

            method: 'POST',

            data: payload,

            processData: false,

            contentType: false

        });
    }


    // =========================
    // SCENES
    // =========================


    function openScenes(film) {

        sceneFilm = film;

        $('#sceneTitle').text(
            'Scenes: ' + (film.title || '')
        );

        $('#sceneRows').empty();

        const scenes = parseScenes(film.scene);

        if (scenes.length) {

            scenes.forEach(function (scene) {
                addSceneRow(scene);
            });

        } else {

            addSceneRow();
        }

        sceneModal.showModal();
    }


    $('#sceneRows')
        .on('click', '.s-del', function () {

            $(this).closest('tr').remove();

        })
        .on('input', '.s-time', function () {

            this.setCustomValidity('');

        });



    // =========================
    // SCENES (2 x [HH : MM : SS] - [HH : MM : SS])
    // =========================

    function pad2(v) {
        return String(v).padStart(2, '0');
    }

    function parseHmsParts(raw) {
        const cleaned = String(raw || '').trim();
        const match = cleaned.match(/^(\d{1,3}):([0-5]\d):([0-5]\d)$/);
        if (!match) return null;
        return { h: pad2(match[1]), m: match[2], s: match[3] };
    }

    function splitTimeRange(value) {
        const parts = String(value || '').split(/\s*-\s*/);
        const start = parseHmsParts(parts[0]) || { h: '', m: '', s: '' };
        const end = parseHmsParts(parts[1]) || { h: '', m: '', s: '' };
        return { start, end };
    }

    function buildHmsBox(clsPrefix, parts, ariaLabelPrefix) {
        const makeSeg = (part, max, ph, label) =>
            $('<input type="text" inputmode="numeric" maxlength="2">')
                .addClass(`hms-${clsPrefix} hms-${part}`)
                .attr({ placeholder: ph, 'aria-label': `${ariaLabelPrefix} ${label}`, 'data-max': max })
                .val(parts[part] || '');

        return $('<div class="hms">')
            .attr('data-side', clsPrefix)
            .append(
                makeSeg('h', 99, 'HH', 'giờ'),
                $('<span>:</span>'),
                makeSeg('m', 59, 'MM', 'phút'),
                $('<span>:</span>'),
                makeSeg('s', 59, 'SS', 'giây')
            );
    }

    function readHmsBox($box) {
        const hRaw = $box.find('.hms-h').val().trim();
        const mRaw = $box.find('.hms-m').val().trim();
        const sRaw = $box.find('.hms-s').val().trim();

        const isEmpty = !hRaw && !mRaw && !sRaw;
        const isComplete = hRaw !== '' && mRaw !== '' && sRaw !== '';
        if (isEmpty) return { empty: true, valid: true, value: '' };
        if (!isComplete) return { empty: false, valid: false, value: '' };

        const h = Number(hRaw), m = Number(mRaw), s = Number(sRaw);
        if (!Number.isInteger(h) || h < 0 || h > 99) return { empty: false, valid: false, value: '' };
        if (!Number.isInteger(m) || m < 0 || m > 59) return { empty: false, valid: false, value: '' };
        if (!Number.isInteger(s) || s < 0 || s > 59) return { empty: false, valid: false, value: '' };

        return { empty: false, valid: true, value: `${pad2(h)}:${pad2(m)}:${pad2(s)}` };
    }

    function getDraftScenes() {
        const draft = [];
        $('#sceneRows tr').each(function () {
            const $row = $(this);
            const start = readHmsBox($row.find('.hms[data-side="start"]'));
            const end = readHmsBox($row.find('.hms[data-side="end"]'));
            const desc = $row.find('.s-desc').val().trim();

            if (start.empty && end.empty && !desc) return;
            const time = (start.value || end.value) ? `${start.value} - ${end.value}` : '';
            draft.push({ time, desc });
        });
        return draft;
    }

    function updateSceneJsonCount() {
        const len = JSON.stringify(getDraftScenes()).length;
        const $counter = $('#sceneJsonCount');
        $counter.text(`${len} / ${MAX_SCENE_LENGTH} ký tự`);
        $counter.toggleClass('is-over', len > MAX_SCENE_LENGTH);
    }

    function addSceneRow(scene) {
        const { start, end } = splitTimeRange(scene && scene.time);
        const desc = scene && scene.desc ? String(scene.desc) : '';

        const $startBox = buildHmsBox('start', start, 'Bắt đầu');
        const $endBox = buildHmsBox('end', end, 'Kết thúc');

        const $timeCell = $('<td class="time">').append(
            $('<div class="time-range">').append(
                $startBox,
                $('<span class="time-sep">-</span>'),
                $endBox
            )
        );

        const $desc = $('<input type="text" class="field s-desc">')
            .attr({ placeholder: 'Mô tả scene', 'aria-label': 'Description' })
            .val(desc);

        const $delete = $('<button type="button" class="s-del" aria-label="Xóa scene">×</button>');

        $('<tr>').append($timeCell, $('<td>').append($desc), $('<td class="del">').append($delete))
            .appendTo('#sceneRows');

        updateSceneJsonCount();
        return $startBox.find('.hms-h');
    }

    $('#addScene').off('click').on('click', function () {
        addSceneRow().trigger('focus');
    });

    $('#sceneRows')
        .on('click', '.s-del', function () {
            $(this).closest('tr').remove();
            updateSceneJsonCount();
        })
        .on('input', '.hms input', function () {
            this.value = this.value.replace(/\D/g, '').slice(0, 2);
            $(this).closest('.hms').removeClass('is-invalid');
            this.setCustomValidity('');
            if (this.value.length === 2) {
                const $inputs = $(this).closest('tr').find('.hms input');
                const idx = $inputs.index(this);
                if (idx >= 0 && idx < $inputs.length - 1) {
                    $inputs.eq(idx + 1).trigger('focus').select();
                }
            }
            updateSceneJsonCount();
        })
        .on('blur', '.hms input', function () {
            const val = this.value.trim();
            if (val !== '') this.value = pad2(val);
            updateSceneJsonCount();
        })
        .on('input', '.s-desc', updateSceneJsonCount);

    function collectScenes() {
        const scenes = [];
        let invalidEl = null;

        $('#sceneRows tr').each(function () {
            const $row = $(this);
            const $startBox = $row.find('.hms[data-side="start"]');
            const $endBox = $row.find('.hms[data-side="end"]');
            const desc = $row.find('.s-desc').val().trim();

            const start = readHmsBox($startBox);
            const end = readHmsBox($endBox);

            if (start.empty && end.empty && !desc) return;

            if (!start.valid) {
                $startBox.addClass('is-invalid');
                invalidEl = $startBox.find('.hms-h')[0];
                invalidEl.setCustomValidity('Nhập giờ bắt đầu hợp lệ (HH:MM:SS).');
                return false;
            }
            if (!end.valid) {
                $endBox.addClass('is-invalid');
                invalidEl = $endBox.find('.hms-h')[0];
                invalidEl.setCustomValidity('Nhập giờ kết thúc hợp lệ (HH:MM:SS).');
                return false;
            }
            if (end.value <= start.value) {
                $endBox.addClass('is-invalid');
                invalidEl = $endBox.find('.hms-h')[0];
                invalidEl.setCustomValidity('Giờ kết thúc phải sau giờ bắt đầu.');
                return false;
            }

            $startBox.add($endBox).removeClass('is-invalid');
            scenes.push({ time: `${start.value} - ${end.value}`, desc });
        });

        if (invalidEl) {
            invalidEl.reportValidity();
            invalidEl.focus();
            return null;
        }

        scenes.sort((a, b) => a.time.localeCompare(b.time));
        return scenes;
    }
    function normalizeScenesInput(raw) {
        if (!raw) return [];

        let data = raw;
        if (typeof data === 'string') {
            const trimmed = data.trim();
            if (!trimmed) return [];
            try {
                data = JSON.parse(trimmed);
                // Phòng trường hợp bị double-encode thành chuỗi JSON lần 2
                if (typeof data === 'string') {
                    data = JSON.parse(data);
                }
            } catch (e) {
                console.warn('Parse Scene JSON lỗi:', e, raw);
                return [];
            }
        }

        if (!Array.isArray(data)) return [];

        return data.map(function (item) {
            return {
                time: item && (item.time ?? item.Time) ? String(item.time ?? item.Time) : '',
                desc: item && (item.desc ?? item.Desc) ? String(item.desc ?? item.Desc) : ''
            };
        });
    }

    // =========================
    // EVENT: VIEW
    // =========================

    $('#toggleView').on('click', function () {

        const firstIndex =
            (page - 1) * PAGE_SIZE[view];

        view = view === 'gallery' ? 'list' : 'gallery';

        page = Math.floor(
            firstIndex / PAGE_SIZE[view]
        ) + 1;

        try {
            localStorage.setItem('filmView', view);
        } catch (error) {
            // Không ảnh hưởng chức năng.
        }

        load();
    });


    // =========================
    // EVENT: SEARCH
    // =========================

    $('#btnSearch').on('click', function () {

        page = 1;

        load();
    });


    $('#keyword').on('keydown', function (event) {

        if (event.key === 'Enter') {

            event.preventDefault();

            page = 1;

            load();
        }
    });


    // =========================
    // EVENT: PAGINATION
    // =========================

    $('#pages').on('click', 'button', function () {

        const target = Number(
            $(this).attr('data-page')
        );

        if (!target || target === page) return;

        page = target;

        load();

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });


    // =========================
    // EVENT: FILM
    // =========================

    $('#btnAdd').on('click', function () {

        openFilmModal(null);

    });


    let isLoadingDetail = false;

    $('#films').on('click', '.film', function () {
        if (isLoadingDetail) return;

        const $card = $(this);
        const filmId = Number($card.data('filmId') || $card.attr('data-id'));
        if (!filmId) return;

        isLoadingDetail = true;
        $card.addClass('is-loading');

        $.ajax({
            url: '/Film/GetMovieDetail', // đổi đúng tên Controller nếu khác
            type: 'GET',
            data: { id: filmId }
        })
            .done(function (res) {
                // Hỗ trợ cả 2 kiểu: trả thẳng object movie hoặc bọc { status, data }
                const detail = (res && typeof res === 'object' && 'data' in res) ? res.data : res;

                if (!detail || res?.status === false) {
                    base.notification('error', res?.message || 'Không lấy được chi tiết phim.');
                    return;
                }

                openFilmModal(detail);
            })
            .fail(function () {
                base.notification('error', 'Lỗi khi tải chi tiết phim.');
            })
            .always(function () {
                isLoadingDetail = false;
                $card.removeClass('is-loading');
            });
    });


    $('.js-close').on('click', function () {

        modal.close();

    });


    $('#filmForm').on('submit', function (event) {

        event.preventDefault();

        if (!form.reportValidity()) return;

        const data = collectFilmForm();

        if (!data.title) {

            form.elements.title.focus();

            return;
        }

        const $submit = $('#filmForm [type="submit"]')
            .prop('disabled', true);

        saveFilm(data)

            .done(function () {

                modal.close();

                if (editingId === null) {
                    page = 1;
                }

                load();

            })
            .fail(function (error) {
                base.notification('error', 'Không lưu được phim. Kiểm tra Action CreateOrUpdate.');

            })
            .always(function () {

                $submit.prop('disabled', false);

            });
    });


    $(modal).on('close', function () {

        cancelImageRead();

    });


    // =========================
    // EVENT: SCENES
    // =========================

    $('#sceneForm').on('submit', function (event) {

        event.preventDefault();

        const scenes = collectScenes();

        if (scenes === null) return;

        const $submit = $('#sceneForm [type="submit"]')
            .prop('disabled', true);

        saveScenes(scenes)

            .done(function () {

                sceneModal.close();

                load();

            })

            .fail(function (error) {

                console.error('Save Scenes:', error);

                alert(
                    'Chưa lưu được Scenes. Kiểm tra Action CreateOrUpdate.'
                );

            })

            .always(function () {

                $submit.prop('disabled', false);

            });
    });


    $('.js-close-scene').on('click', function () {

        sceneModal.close();

    });


    $(sceneModal).on('close', function () {

        sceneFilm = null;

    });


    // =========================
    // INITIALIZE
    // =========================

    try {

        view = localStorage.getItem('filmView') === 'list'
            ? 'list'
            : 'gallery';

    } catch (error) {

        view = 'gallery';

    }

    load();

})(jQuery);
