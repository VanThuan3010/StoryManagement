$(function () {
    window.ComicImg = {
        init: function () {
            ComicImg.action();
        },
        action: function () {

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
                        EpisodeOrder: row.find('.order-input').val()
                    });

                });

                if (selected.length === 0) {
                    notification('warning', 'Please select at least one image!');
                    return;
                }
                var datas = new FormData();
                datas.append('EpisodeId', $('#comicConfig').data('episode-id'));
                datas.append('ChapterId', 0);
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
                    notification('warning', 'Please select at least one image!');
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