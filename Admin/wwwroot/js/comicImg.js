$(function () {
    window.ComicImg = {
        init: function () {
            ComicImg.action();
            $('#saveChapterId').on('change', function () {

                var chapterId = parseInt($(this).val(), 10);

                if (chapterId !== 0) {
                    $('.chapter-order-input').prop('disabled', false);
                } else {
                    $('.chapter-order-input')
                        .prop('disabled', true)
                        .val('');
                }

            });
        },
        action: function () {
            /* =================================
               1. SEARCH CHAPTER
            ================================= */

            var searchTimer = null;

            $('#txtComicSearch').on('input', function () {
                var keyword = $(this).val().trim();

                // Reset chapter đã chọn và chapter đã load
                $(this).removeData('chapter-id');

                $('#saveChapterId').val(0).trigger('change');

                clearTimeout(searchTimer);

                if (keyword.length < 2) {
                    $('#comicSearchSuggestions').hide().empty();
                    return;
                }

                searchTimer = setTimeout(function () {

                    $.ajax({
                        url: '/Chapter/GetChapter',
                        type: 'GET',
                        data: {
                            limit: 10,
                            offset: 0,
                            idStory: $('#saveStoryId').val(),
                            search: keyword
                        },
                        success: function (res) {

                            // Kiểm tra nếu người dùng đã nhập từ khóa khác
                            if ($('#txtComicSearch').val().trim() !== keyword) {
                                return;
                            }

                            var list = res.rows || [];
                            var html = '';

                            $.each(list, function (i, item) {

                                // Hỗ trợ cả PascalCase và camelCase
                                var chapterId = item.ChapterId || item.chapterId;
                                var title = item.Title || item.title || '';

                                if (!chapterId) return;

                                var safeTitle = $('<div>').text(title).html();

                                html += `
                        <div class="suggestion-item"
                             data-id="${chapterId}"
                             data-title="${safeTitle}">
                            ${safeTitle}
                        </div>
                    `;
                            });

                            if (html === '') {
                                html = `
                        <div class="suggestion-item text-muted">
                            No results found
                        </div>
                    `;
                            }

                            $('#comicSearchSuggestions')
                                .html(html)
                                .show();
                        },
                        error: function (xhr) {
                            console.log('GetChapter error:', xhr.responseText);
                            $('#comicSearchSuggestions').hide().empty();
                        }
                    });

                }, 300);
            });


            /* =================================
               2. SELECT CHAPTER
            ================================= */

            $(document).on('click', '#comicSearchSuggestions .suggestion-item[data-id]', function () {

                var chapterId = $(this).attr('data-id');
                var title = $(this).attr('data-title');

                $('#txtComicSearch')
                    .val(title)
                    .data('chapter-id', chapterId);

                $('#comicSearchSuggestions').hide().empty();
            });


            /* =================================
               3. LOAD CHAPTER DETAIL
            ================================= */

            $('#btnLoadComic').on('click', function () {

                var chapterId = $('#txtComicSearch').data('chapter-id');

                if (!chapterId) {
                    base.notification('warning', 'Please select a chapter!');
                    return;
                }

                $.ajax({
                    url: '/Chapter/GetDetailChapter',
                    type: 'POST',
                    data: {
                        idChapter: chapterId
                    },
                    beforeSend: function () {

                        $('#btnLoadComic').prop('disabled', true);

                        $('#comicContent').html(`
                <div class="text-center py-5">
                    <i class="fa fa-spinner fa-spin"></i> Loading...
                </div>
            `);
                    },
                    success: function (res) {

                        var data = res.rows || res.Rows;
                        var chapter = Array.isArray(data) ? data[0] : data;
                        if (!chapter) {
                            $('#comicContent').html(`
                    <div class="text-muted text-center py-5">
                        No chapter data found.
                    </div>
                `);
                            return;
                        }
                        $('#saveChapterId').val(chapterId).trigger('change');

                        // Duyệt từng ảnh
                        $('.comic-table tbody tr').each(function () {

                            var row = $(this);

                            var imageChapterId = String(row.attr('data-chapter-id') || '');

                            var chapterOrder = row.attr('data-chapter-order') || '';

                            var input = row.find('.chapter-order-input');

                            // Mặc định để trống
                            input.val('');

                            // Nếu ChapterId trùng thì điền ChapterOrder
                            if (imageChapterId === chapterId) {
                                input.val(chapterOrder);
                            }

                        });

                        // Hỗ trợ PascalCase và camelCase
                        var title = chapter.Title || chapter.title || '';
                        var content = chapter.Content || chapter.content || '';

                        var safeTitle = $('<div>').text(title).html();
                        var safeContent = $('<div>').text(content).html();

                        $('#comicContent').html(`
                <div class="chapter-detail">
                    <h5 class="chapter-title">
                        ${safeTitle}
                    </h5>

                    <hr />

                    <div class="chapter-content">
                        ${safeContent.replace(/\r?\n/g, '<br>')}
                    </div>
                </div>
            `);
                    },
                    error: function (xhr) {

                        base.notification('error', 'Unable to load chapter detail!');
                    },
                    complete: function () {
                        $('#btnLoadComic').prop('disabled', false);
                    }
                });

            });

            // Hide suggestions when clicking outside
            $(document).on('click', function (e) {
                if (!$(e.target).closest('.comic-search-input').length) {
                    $('#comicSearchSuggestions').hide();
                }
            });
            // Update selected count
            function updateSelectedCount() {
                var count = $('.image-checkbox:checked').length;

                $('#selectedCount').text('(' + count + ' selected)');
            }

            // Checkbox All
            $('#checkAll').on('change', function () {

                $('.image-checkbox').prop(
                    'checked',
                    $(this).prop('checked')
                );

                updateSelectedCount();
            });

            // Checkbox từng dòng
            $('.image-checkbox').on('change', function () {

                $('#checkAll').prop(
                    'checked',
                    $('.image-checkbox:not(:checked)').length === 0
                );

                updateSelectedCount();
            });

            // Save
            $('#btnSave').on('click', function () {

                var selected = [];

                $('.image-checkbox:checked').each(function () {

                    var row = $(this).closest('tr');

                    selected.push({
                        Id: row.find('.image-id').val(),
                        Name: row.find('.image-name').val(),
                        EpisodeOrder: row.find('.order-input').val(),
                        ChapterOrder: row.find('.chapter-order-input').val()
                    });

                });

                if (selected.length === 0) {
                    base.notification('warning', 'Please select at least one image!');
                    return;
                }
                var datas = new FormData();
                datas.append('EpisodeId', $('#comicConfig').data('episode-id'));
                datas.append('ChapterId', $('#saveChapterId').val());
                datas.append('imgList', JSON.stringify(selected));
                $.ajax({
                    url: '/Comic/CreateOrUpdateComicImg',
                    type: 'post',
                    processData: false,
                    contentType: false,
                    data: datas,
                    beforeSend: function () {
                        $('#btnSave').prop('disabled', true);
                    },
                    success: function (res) {
                        $('#btnSave').prop('disabled', false);
                        if (res.status) {
                            window.location.reload();
                        } else {
                            base.notification('error', res.message);
                        }
                    }
                })
            });


            // Delete
            $('#btnDelete').on('click', function () {
                var selected = [];

                $('.image-checkbox:checked').each(function () {

                    var row = $(this).closest('tr');

                    selected.push({
                        Id: row.find('.image-id').val()
                    });

                });

                if (selected.length === 0) {
                    base.notification('warning', 'Please select at least one image!');
                    return;
                }
                var datas = new FormData();
                datas.append('idList', JSON.stringify(selected));
                $.ajax({
                    url: '/Comic/DeleteComicImg',
                    type: 'post',
                    processData: false,
                    contentType: false,
                    data: datas,
                    beforeSend: function () {
                        $('#btnDelete').prop('disabled', true);
                    },
                    success: function (res) {
                        $('#btnDelete').prop('disabled', false);
                        if (res.status) {
                            window.location.reload();
                        } else {
                            base.notification('error', res.message);
                        }
                    }
                })

            });

            // Preview image
            $('.image-link').on('click', function () {

                var fileName = $(this).data('file');

                // Lấy config từ View
                let imageUrl = $('#comicConfig').data('image-url');
                let idEpisode = $('#comicConfig').data('episode-id');

                $('.image-link').removeClass('active');
                $(this).addClass('active');

                $('#previewImage')
                    .hide()
                    .off('load error')
                    .on('load', function () {

                        $('#emptyPreview').hide();
                        $(this).show();

                    })
                    .on('error', function () {

                        $(this).hide();

                        $('#emptyPreview')
                            .text('Unable to load image!')
                            .show();

                    })
                    .attr('src',
                        imageUrl
                        + '?idEpisode=' + idEpisode
                        + '&fileName=' + encodeURIComponent(fileName)
                        + '&_=' + new Date().getTime()
                    );

            });
        }
    }
});
$(document).ready(function () {
    ComicImg.init();
});