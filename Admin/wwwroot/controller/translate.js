$(function () {
    window.Translate = {
        init: function () {
            Translate.action();
        },
        action: function () {
            $('#btnSubmit').on('click', function () {
                const file = $('#txtFile')[0].files[0];
                const outputFileName = $('#outputFileName').val().trim();

                if (!file) {
                    base.notification('error', 'Please select a TXT file.');
                    return;
                }

                if (!file.name.toLowerCase().endsWith('.txt')) {
                    base.notification('error', 'Only TXT files are allowed.');
                    return;
                }

                var formData = new FormData();
                formData.append('file', file);
                formData.append('outputFileName', outputFileName);

                $.ajax({
                    url: '/Translate/StartTranslate',
                    type: 'post',
                    processData: false,
                    contentType: false,
                    data: formData,
                    beforeSend: function () {
                        $('#btnSubmit').prop('disabled', true);
                        $('#btnSubmit').html(base.loadButton("Translating"));
                    },
                    success: function (res) {
                        $('#btnSubmit').prop('disabled', false);
                        $('#btnSubmit').html("Translate");
                        if (res.status) {
                            $.confirm({
                                title: 'Notification!',
                                content: 'Translate complete, do you want to download result?',
                                buttons: {
                                    formSubmit: {
                                        text: 'Download',
                                        btnClass: 'btn btn-primary',
                                        action: function () {
                                            Translate.downloadURI(res.data, res.fileName);

                                            // Dọn file trong Input và Output.
                                            $.ajax({
                                                url: '/Translate/Cleanup',
                                                type: 'POST',
                                                success: function (cleanupRes) {
                                                    if (!cleanupRes.success) {
                                                        base.notification('error', cleanupRes.message);
                                                    }
                                                },
                                                error: function () {
                                                    base.notification('error', 'Cleanup failed.');
                                                }
                                            });
                                        }
                                    },
                                    cancel: {
                                        text: 'Close',
                                        btnClass: 'btn btn-danger',
                                        action: function () {
                                            $.ajax({
                                                url: '/Translate/Cleanup',
                                                type: 'POST'
                                            });
                                        }
                                    }
                                }
                            });
                        } else {
                            base.notification('error', res.message);
                        }
                    }
                })
            });
        },
        cleanTranslateFolder: function () {
            $.ajax({
                url: '/Translate/Cleanup',
                type: 'POST',
                data: {
                    id: res.id
                },
                success: function (cleanupRes) {
                    if (!cleanupRes.status) {
                        base.notification('error', 'Failed to clean temporary files.');
                    }
                },
                error: function () {
                    base.notification('error', 'Failed to clean temporary files.');
                }
            });
        },
        downloadURI: function (uri, name) {
            var link = document.createElement("a");
            link.download = name;
            link.href = uri;
            link.click();
        },
    }
});
$(document).ready(function () {
    Translate.init();
});