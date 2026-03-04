$(function(){
    var msgD = $("body").msgD()
    var atype_dialog  = $(".atype_dialog")
    function setMessage(msg, classes){
        msgD.msgD("set_message", {
            message: msg,
            classes: classes
        }) 
    }
    function hideMessage(){
        msgD.msgD("hide")
    }

    function showAtypeFormLoading(afterFunc){
        var sprite =  $(".atype_dialog .model_form .loading_sprite")
        sprite.fadeIn(function(){
            if(afterFunc){
                afterFunc()
            }   
        })

    }
    function hideAtypeFormLoading(afterFunc){
        var sprite =  $(".atype_dialog .model_form .loading_sprite")
        sprite.fadeOut(function(){
            if(afterFunc){
                afterFunc()
            }
        })
    }
    function hideAtypeForm(afterFunc){
        $(".atype_dialog .model_form >:not(.loading_sprite)").fadeOut(300).promise().done(function(){
            if(afterFunc){
                afterFunc()
            }
        });
    }
    function showAtypeForm(afterFunc){
        $(".atype_dialog .model_form >:not(.loading_sprite)").fadeIn(300).promise().done(function(){
            if(afterFunc){
                afterFunc()
            }
        });
    }

    function displayAddAtype(){
        hideMessage()
        hideAtypeForm(function(){
            hideAtypeFormLoading(function(){
                var form = $(".atype_dialog .model_form")
                form[0].reset()
                form.find(".errors").remove()
                form.find("h3").html("Add Appointment Type")

                atype_dialog.find(".edit_link, .delete_link").css("opacity",0.0).show()
                atype_dialog.find(".edit_link, .delete_link").animate({"opacity":0.99}, 300)
                form.find(".cancel_button").hide()
                $(".atype_dialog .model_row").removeClass("editing")
                showAtypeForm()
            })        
        })
    }
    function deleteAtype(pk){
        atype_dialog.find(".edit_link, .delete_link").fadeOut()
        atype_dialog.find(".loading_sprite span").html("Deleting Appointment Type Record")
        hideMessage()
        hideAtypeForm(function(){
            showAtypeFormLoading(function(){
                $.post(URLS['delete_atype'].replace(URLS_PK_PLACE_HOLDER, pk),{},function(data){
                    if(data.success){
                        $(".atype_dialog .model_row[data-pk="+data.appointment_type.pk+"]").slideUp(function(){
                            $(this).remove()
                            $("#id_type option[value='"+data.appointment_type.pk+"']").remove()
                            $(".appointments_form").change()
                        })
                    }else{
                        setMessage("Unable to delete appointment type record!", "error")   
                    }
                    hideAtypeFormLoading(function(){
                        atype_dialog.find(".edit_link, .delete_link").css("opacity",0.0).show()
                        atype_dialog.find(".edit_link, .delete_link").animate({"opacity":0.99}, 300)
                        showAtypeForm()
                        setMessage("Successfully deleted appointment type!", "success")   
                    });
                }).error(function(res){
                    setMessage("Unable to delete appointment type record!", "error")   
                    hideAtypeFormLoading(function(){
                        atype_dialog.find(".edit_link, .delete_link").css("opacity",0.0).show()
                        atype_dialog.find(".edit_link, .delete_link").animate({"opacity":0.99}, 300)
                        showAtypeForm()
                    });
                })
            })        
        });
    }
    function loadAtype(pk){
        atype_dialog.find(".loading_sprite span").html("Loading Appointment Type Data")
        atype_dialog.find(".edit_link, .delete_link").fadeOut()
        atype_dialog.find(".model_row[data-pk="+pk+"]").addClass("editing")   
        console.log(pk)
        hideMessage()
        hideAtypeForm(function(){
            showAtypeFormLoading(function(){
                $.get(URLS['atype_details'].replace(URLS_PK_PLACE_HOLDER, pk), function(res){
                    if(res.success){
                        editAtype(res)
                    }else{
                        displayAddAtype()
                    }
                }).error(function(evt){
                    displayAddAtype()
                });
            })
        })   
        
    }
    function updateAtypeForm(data){
        var form = $(".atype_dialog .model_form")
        form[0].reset()
        form.find(".errors").remove()
        form.find("input[name=name]").val(data.name)
        form.find("textarea[name=description]").val(data.description)
        form.find("input[name=cost]").val(data.cost)
        form.find("input[name=duration]").val(data.duration)
        form.find("input[name=billing_code]").val(data.billing_code)
        form.find("input[name=active]").attr("checked", data.active?"checked":null)

    }
    function editAtype(evt){
        var form = $(".atype_dialog .model_form")
        form.find("h3").html("Edit Appointment Type")
        form.find(".cancel_button").show()
        updateAtypeForm(evt)
        hideAtypeFormLoading(function(){
            showAtypeForm()    
        })
    }
    $(".atype_dialog .edit_link").live('click', function(){
        loadAtype($(this).parent().data("pk"))
    });
    $(".atype_dialog .delete_link").live('click', function(){
        deleteAtype($(this).parent().data("pk"))
    });
    $(".atype_dialog .cancel_button").click(function(){
        displayAddAtype()
        return false
    });
    $(".atype_dialog .model_form").submit(function(){
        var self = $(this)
        var action = self.attr("action")
        var editing = $(".atype_dialog .model_row.editing")
        self.find(".errors").remove()
        if(editing.length){
            var pk = editing.data("pk")
            action = action.replace(URLS_PK_PLACE_HOLDER, pk)
        }
        var data = self.serialize()
        self.find("input, select, button").attr('disabled', 'disabled')
        atype_dialog.find(".loading_sprite span").html("Saving Appointment Type Data")

        hideMessage()
        hideAtypeForm(function(){
            showAtypeFormLoading(function(){
                $.post(action, data, function(res){
                    if(res.success){
                        var data = res.appointment_type
                        updateAtypeForm(data) //update form fields

                        var display_name = data.name
                        if(!data.active){
                            display_name += " <span>(Inactive)</span>"
                        }
                        var row = $(".atype_dialog .model_row[data-pk="+data.pk+"]")
                        if(row.length){
                            row.find(".model_name").html(display_name).attr("title", data.description)
                        }else{
                            var row = $(".atype_dialog .model_row_template .model_row").clone()                        
                            row.find(".model_name").html(display_name).attr("title", data.description)
                            console.log(data)
                            $(".atype_dialog .model_list").prepend(row)
                            row.hide()
                            row.slideDown()
                            row.attr("data-pk", data.pk)
                        }
                        if(!data.active){
                            $("#id_type option[value='"+data.pk+"']").remove()
                        }else{
                            var option = $("#id_type option[value='"+data.pk+"']")
                            var display_name = data.name + " ($"+data.cost+".00 - "+data.duration+" minutes)"
                            if(!option.length){
                                option = $("<option value='"+data.pk+"'>"+display_name+"</option>")
                                $("#id_type").append(option)    
                            }else{
                                option.html(display_name)
                            }
                            option.attr("data-duration", data.duration)
                            option.attr("data-price", "$"+data.cost+".00")
                            if($("#id_type").css("visibility") == "visible"){
                                $("#id_type").val(data.pk)
                            }
                        }         
                        $(".appointments_form").change()
                        if(editing.length){
                            setMessage("Successfully edited appointment type record!", "success")   
                        }else{
                            setMessage("Successfully created appointment type record!", "success")   
                        }
                    }else{
                        var errors = res.errors
                        for(var key in errors){
                            error = errors[key]
                            var parent = $(".atype_dialog .model_form [name="+key+"]").parent()
                            parent.append('<div class="errors" title="'+error+'"></div>')
                        }

                        if(editing.length){
                            setMessage("Unable to edit appointment type record!", "error")   
                        }else{
                            setMessage("Unable to create appointment type record!", "error")   
                        }
                    }
                    self.find("input, select, button").attr('disabled', null)
                    hideAtypeFormLoading(function(){
                        showAtypeForm()    
                    })
                }).error(function(res){
                    self.find("input, select, button").attr('disabled', null)

                    if(editing.length){
                        setMessage("Unable to edit appointment type record!", ["error"])   
                    }else{
                        setMessage("Unable to create appointment type record!", ["error"])   
                    }
                    hideAtypeFormLoading(function(){
                        showAtypeForm()    
                    })
                })
            })
        })
        return false
    })
})