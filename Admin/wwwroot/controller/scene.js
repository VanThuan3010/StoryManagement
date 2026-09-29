$(function () {
    window.scene = {
        init: function () {
            scene.action();
            scene.tblscene();
            $('#btnCreate').on('click', function () {
                $('#saveIdScene').val(0);
                $('#txtName').val('');
                $('#txtPosition').val('');
                $('#txtContent').val('');

                $('#labelAction').text('Thêm mới');
                $('#modalCreateOrEdit').modal('show');
            });
        },
        action: function () {
            $('#btnSubmit').on('click', function () {
                if ($('#txtName').val().trim() === '') {
                    base.notification('error', 'Tên phân cảnh không được để trống');
                    return;
                }
                var datas = new FormData();
                datas.append('Id', $('#saveIdScene').val());
                datas.append('StoryId', $('#saveStoryId').val());
                datas.append('Name', $('#txtName').val());
                datas.append('Position', $('#txtPosition').val());
                datas.append('Description', $('#txtContent').val());
                $.ajax({
                    url: '/Scene/CreateOrUpdate',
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
                            $("#tblscene").bootstrapTable('refresh');
                            $('#modalCreateOrEdit').modal('hide');
                        } else {
                            base.notification('error', res.message);
                        }
                    }
                })
            });
        },
        tblscene: function () {
            var objTable = $("#tblscene");
            objTable.bootstrapTable('destroy');
            objTable.bootstrapTable({
                method: 'get',
                url: '/Scene/GetScene',
                queryParams: function (p) {
                    var param = $.extend(true, {
                        limit: p.limit,
                        offset: p.offset,
                        idStory: $('#saveStoryId').val(),
                        search: $('#txtSearch').val().trim()
                    }, p);
                    return param;
                },
                formatLoadingMessage: function () {
                    return 'Đang tải dữ liệu...';
                },
                formatNoMatches: function () {
                    return 'Không có dữ liệu';
                },
                striped: true,
                sidePagination: 'server',
                pagination: true,
                paginationVAlign: 'bottom',
                search: false,
                pageSize: 10,
                pageList: [10, 20],
                columns: [
                    {
                        field: "name",
                        title: "Tên",
                        align: 'center',
                        valign: 600
                    },
                    {
                        field: "position",
                        title: "Chương",
                        align: 'left',
                        valign: 'left',
                        width: 500
                    },
                    {
                        title: "Chức năng",
                        valign: 'middle',
                        align: 'center',
                        class: 'CssAction',
                        formatter: function (value, row, index) {
                            var action = "<div style='width: 200px;'>";
                            action += '<a href="javascript:void(0)" title="Sửa" class="btn btn-primary btn-sm btnEdit"><i class="fas fa-pen"></i></a>';
                            action += '<a href="javascript:void(0)" title="Xóa" class="btn btn-danger btn-sm btnDelete ms-1"><i class="fas fa-times"></i></a>';
                            action += '</div>';
                            return action;
                        },
                        events: {
                            'click .btnDelete': function (e, value, row, index) {
                                $.confirm({
                                    title: 'Cảnh báo!',
                                    content: 'Bạn chắc chắn muốn xóa?',
                                    buttons: {
                                        formSubmit: {
                                            text: 'Xác nhận',
                                            btnClass: 'btn btn-primary',
                                            action: function () {
                                                $.ajax({
                                                    url: '/Scene/Delete',
                                                    type: 'post',
                                                    data: {
                                                        id: row.id,
                                                    },
                                                    success: function (res) {
                                                        if (res.status) {
                                                            base.notification('success', res.message);
                                                            $("#tblscene").bootstrapTable('refresh', { silent: true });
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
                                $('#saveIdScene').val(row.id);
                                $('#txtName').val(row.name);
                                $('#txtPosition').val(row.position);
                                $('#txtContent').val(row.description);
                                
                                $('#labelAction').text('Chỉnh sửa');
                                $('#modalCreateOrEdit').modal('show');
                            },
                        }
                    }
                ],
                onLoadSuccess: function (data) {
                },
            })
        },
    }
});
$(document).ready(function () {
    scene.init();
});
