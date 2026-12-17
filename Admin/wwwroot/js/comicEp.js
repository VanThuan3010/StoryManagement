$(function () {
    window.ComicEp = {
        init: function () {
            ComicEp.action();
            ComicEp.tblComic();
            $('#btnCreate').on('click', function () {
                $('#txtId').val(0);
                $('#txtName').val('');
                $('#txtNameF').val('');
                $('#epOrder').val(parseInt($('#numberEp').val(), 10) + 1);

                $('#labelAction').text('Thêm mới');
                $('#modalCreateOrEdit').modal('show');
            });
        },
        action: function () {
            $('#btnSubmit').on('click', function () {
                var datas = new FormData();
                datas.append('Id', $('#txtId').val());
                datas.append('IdComic', $('#txtIdComic').val());
                datas.append('Name', $('#txtName').val());
                datas.append('FolderName', $('#txtNameF').val());
                datas.append('Orders', $('#epOrder').val());
                $.ajax({
                    url: '/Comic/CreateOrUpdateComicEpisode',
                    type: 'post',
                    processData: false,
                    contentType: false,
                    data: datas,
                    beforeSend: function () {
                        $('#btnSubmit').prop('disabled', true);
                        $('#btnSubmit').html(base.loadButton("Lưu"));
                    },
                    success: function (res) {
                        $('#btnSubmit').prop('disabled', false);
                        $('#btnSubmit').html("Lưu");
                        if (res.status) {
                            base.notification('success', res.message);
                            $('#modalCreateOrEdit').modal('hide');
                            $("#tblComicEp").bootstrapTable('refresh');
                        } else {
                            base.notification('error', res.message);
                        }
                    }
                })
            });
        },
        tblComic: function () {
            var objTable = $("#tblComicEp");
            objTable.bootstrapTable('destroy');
            objTable.bootstrapTable({
                method: 'get',
                url: '/Comic/GetEpisodes',
                queryParams: function (p) {
                    var param = $.extend(true, {
                        idComic: $('#txtIdComic').val()
                    }, p);
                    return param;
                },
                formatLoadingMessage: function () {
                    return 'Đang tải dữ liệu...';
                },
                formatNoMatches: function () {
                    $('#numberEp').val(0);
                    return 'Không có dữ liệu';
                },
                striped: true,
                sidePagination: 'server',
                pagination: true,
                paginationVAlign: 'both',
                search: false,
                pageSize: 50,
                pageList: [50, 100],
                reorderableRows: true,
                useRowAttrFunc: true,
                columns: [
                    {
                        field: "name",
                        title: "Tên",
                        align: 'left',
                        valign: 'left',
                    },
                    {
                        field: "folderName",
                        title: "Tên thư mục",
                        align: 'left',
                        valign: 'left'
                    },
                    {
                        title: "Chức năng",
                        valign: 'middle',
                        align: 'center',
                        class: 'CssAction',
                        formatter: function (value, row, index) {
                            var action = "<div style='width: 200px;'>";
                            action += '<a href="javascript:void(0)" class="btn btn-primary btn-sm btnEdit"><i class="fas fa-pen"></i></a>';
                            action += '<a href="/Comic/Images?idEpisode=' + row.id + '" class="btn btn-primary btn-sm ms-1"><i class="fa fa-book-open"></i></a>';
                            action += '<a href="javascript:void(0)" class="btn btn-danger btn-sm btnDelete ms-1"><i class="fas fa-times"></i></a>';
                            action += '</div>';
                            return action;
                        },
                        events: {
                            'click .btnDelete': function (e, value, row, index) {
                                $.confirm({
                                    title: 'Cảnh báo!',
                                    content: 'Xóa ? Thao tác này sẽ xóa cả thông tin ảnh của tập này lưu trong dữ liệu',
                                    buttons: {
                                        formSubmit: {
                                            text: 'Xác nhận',
                                            btnClass: 'btn btn-primary',
                                            action: function () {
                                                $.ajax({
                                                    url: '/Comic/DeleteComicEpisode',
                                                    type: 'post',
                                                    data: {
                                                        id: row.id,
                                                    },
                                                    success: function (res) {
                                                        if (res.status) {
                                                            base.notification('success', res.message);
                                                            $("#tblComicEp").bootstrapTable('refresh', { silent: true });
                                                        }
                                                        else {
                                                            base.notification('error', res.message);
                                                        }
                                                    }
                                                });
                                            }
                                        },
                                        cancel: {
                                            text: 'Đóng',
                                            btnClass: 'btn btn-danger'
                                        },
                                    }
                                });
                            },
                            'click .btnEdit': function (e, value, row, index) {
                                $('#txtId').val(row.id);
                                $('#txtName').val(row.name);
                                $('#txtNameF').val(row.folderName);
                                $('#epOrder').val(row.orders);

                                $('#labelAction').text('Sửa thông tin');
                                $('#modalCreateOrEdit').modal('show');
                            },
                        }
                    }
                ],
                onLoadSuccess: function (data) {
                    $('#numberEp').val(data.total);
                },
            })
        },
    }
});
$(document).ready(function () {
    ComicEp.init();
});