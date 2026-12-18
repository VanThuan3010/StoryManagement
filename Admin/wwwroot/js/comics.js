$(function () {
    window.Comic = {
        init: function () {
            Comic.action();
            Comic.tblComic();
            $('#btnCreate').on('click', function () {
                $('#txtIdComic').val(0);
                $('#txtIdStory').val(null);
                $('#txtName').val('');
                $('#txtAuthor').val('');
                $("#tblStories tbody").empty();
                let row = `
                <tr>
                    <td style="width: 100%">
                        <div class="story-search-wrapper">
                            <div class="search-input-container">
                                <input type="text" class="form-control story-search-input" placeholder="Nhập tên truyện..." autocomplete="off" />
                            </div>
                            <div class="search-result-list border rounded bg-white mt-1" style="display:none; position:absolute; z-index:1000; overflow:auto;"></div>
                        </div>
                    </td>
                </tr>`;
                $("#tblStories tbody").append(row);

                $('#labelAction').text('Thêm mới truyện tranh');
                $('#modalCreateOrEdit').modal('show');
            });
        },
        action: function () {
            $(document).on("keyup", ".story-search-input", function () {
                let query = $(this).val().trim();
                let resultDiv = $(this).closest(".story-search-wrapper").find(".search-result-list");
                if (query.length < 2) {
                    resultDiv.hide();
                    return;
                }

                $.get("/Author/SearchStory", { search: query, idSelected: "" }, function (res) {
                    resultDiv.empty();

                    if (res && res.length > 0) {
                        res.forEach(story => {
                            let sName = "";
                            let titleText = "";
                            try {
                                let parsed = JSON.parse(story.name);

                                if (Array.isArray(parsed) && parsed.length > 0) {
                                    sName = parsed[0];
                                    fname = parsed.join('\n');
                                }
                            } catch (e) {
                                sName = story.name;
                                fname = sName;
                            }
                            resultDiv.append(`
                            <div class="p-2 search-item" 
                                 data-id="${story.id}" 
                                 data-name="${sName}" 
                                 title="${fname}"
                                 style="cursor:pointer;">
                                ${sName}
                            </div>`);
                        });
                        resultDiv.show();
                    } else {
                        resultDiv.append(`<div class="p-2 text-muted fst-italic">Không tìm thấy truyện</div>`);
                        resultDiv.show();
                    }
                });
            });
            $(document).on("click", ".search-item", function () {
                let id = $(this).data("id");
                let name = "";
                let titleText = "";
                try {
                    let parsed = JSON.parse($(this).data("name"));

                    if (Array.isArray(parsed) && parsed.length > 0) {
                        name = parsed[0];
                        titleText = parsed.join('\n');
                    }
                } catch (e) {
                    name = $(this).data("name");
                    titleText = name;
                }
                let wrapper = $(this).closest(".story-search-wrapper");
                let resultDiv = wrapper.find(".search-result-list");
                let inputContainer = wrapper.find(".search-input-container");

                resultDiv.hide();

                inputContainer.html(`
                    <div class="selected-story d-inline-flex align-items-center gap-2 border rounded px-2 py-1 bg-light">
                        <span class="story-name line-clamp-1" title="${name}">${name}</span>
                        <button type="button" class="btn btn-sm btn-outline-danger btn-clear-story">×</button>
                    </div>
                `);
                $('#txtIdStory').val(id);

            });
            $(document).on("click", ".btn-clear-story", function () {
                let wrapper = $(this).closest(".story-search-wrapper");
                let inputContainer = wrapper.find(".search-input-container");

                inputContainer.html(`
                    <input type="text"
                           class="form-control story-search-input"
                           placeholder="Tìm truyện...">
                `);
                $('#txtIdStory').val(null);
            });
            $('#btnSubmit').on('click', function () {
                var datas = new FormData();
                datas.append('Id', $('#txtIdComic').val());
                datas.append('Name', $('#txtName').val());
                datas.append('Path', $('#txtPath').val());
                datas.append('IdStory', $('#txtIdStory').val());
                datas.append('Author', $('#txtAuthor').val());
                $.ajax({
                    url: '/Comic/CreateOrUpdateComic',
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
                            $("#tblComic").bootstrapTable('refresh');
                        } else {
                            base.notification('error', res.message);
                        }
                    }
                })
            });
        },
        tblComic: function () {
            var objTable = $("#tblComic");
            objTable.bootstrapTable('destroy');
            objTable.bootstrapTable({
                method: 'get',
                url: '/Comic/GetComic',
                queryParams: function (p) {
                    var param = $.extend(true, {
                        search: "",
                        limit: p.limit,
                        offset: p.offset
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
                        field: "storyName",
                        title: "Tên truyện chữ",
                        align: 'left',
                        valign: 'left',
                        formatter: function (value) {
                            try {
                                let arr = JSON.parse(value);
                                if (Array.isArray(arr))
                                    return arr.join("<br>");
                                return value;
                            } catch (e) {
                                return value;
                            }
                        }
                    },
                    {
                        field: "path",
                        title: "Lưu trên máy",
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
                            action += '<a href="/Comic/Episodes?idComic=' + row.id + '" title="Episodes" class="btn btn-success btn-sm ms-1"><i class="fa fa-book-open"></i></a>';
                            action += '<a href="javascript:void(0)" class="btn btn-danger btn-sm btnDelete ms-1"><i class="fas fa-times"></i></a>';
                            action += '</div>';
                            return action;
                        },
                        events: {
                            'click .btnDelete': function (e, value, row, index) {
                                $.confirm({
                                    title: 'Cảnh báo!',
                                    content: 'Xóa truyện tranh? Thao tác này sẽ xóa cả Episode và Images lưu trong dữ liệu',
                                    buttons: {
                                        formSubmit: {
                                            text: 'Xác nhận',
                                            btnClass: 'btn btn-primary',
                                            action: function () {
                                                $.ajax({
                                                    url: '/Comic/DeleteComic',
                                                    type: 'post',
                                                    data: {
                                                        id: row.chapterId,
                                                    },
                                                    success: function (res) {
                                                        if (res.status) {
                                                            base.notification('success', res.message);
                                                            $("#tblComic").bootstrapTable('refresh', { silent: true });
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
                                $('#txtIdComic').val(row.id);
                                $('#txtIdStory').val(row.idStory);
                                $('#txtName').val(row.name);
                                $('#txtPath').val(row.path);
                                $('#txtAuthor').val(row.author);
                                $("#tblStories tbody").empty();
                                let rowHtml = "";
                                if (row.idStory == null || row.idStory == 0) {
                                    rowHtml = `
                                    <tr>
                                        <td style="width: 100%">
                                            <div class="story-search-wrapper">
                                                <div class="search-input-container">
                                                    <input type="text" class="form-control story-search-input" placeholder="Nhập tên truyện..." autocomplete="off" />
                                                </div>
                                                <div class="search-result-list border rounded bg-white mt-1" style="display:none; position:absolute; z-index:1000; overflow:auto;"></div>
                                            </div>
                                        </td>
                                    </tr>`;
                                } else {
                                    let sName = "";
                                    try {
                                        sName = JSON.parse(row.storyName)[0];
                                    } catch (e) {
                                        sName = row.storyName;
                                    }
                                    rowHtml = `
                                    <tr>
                                        <td style="width: 100%">
                                            <div class="story-search-wrapper">
                                                <div class="search-input-container">
                                                    <div class="selected-story d-inline-flex align-items-center gap-2 border rounded px-2 py-1 bg-light">
                                                        <span class="story-name line-clamp-1">${sName}</span>
                                                        <button type="button" class="btn btn-sm btn-outline-danger btn-clear-story">×</button>
                                                    </div>
                                                </div>
                                                <div class="search-result-list border rounded bg-white mt-1"
                                                        style="display:none; position:absolute; z-index:1000; max-height:200px; overflow:auto;"></div>
                                            </div>
                                        </td>
                                    </tr>`;
                                }
                                $("#tblStories tbody").append(rowHtml);

                                $('#labelAction').text('Sửa thông tin');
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
    Comic.init();
});