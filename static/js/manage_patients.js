$(function(){

    var msgD = $("body").msgD()
    function setMessage(msg, classes){
        msgD.msgD("set_message", {
            message: msg,
            classes: classes
        }) 
    }
    function hideMessage(){
        msgD.msgD("hide")
    }

    function showPatientFormLoading(afterFunc){
        var sprite =  $(".patient_form .loading_sprite")
        sprite.fadeIn(function(){
            if(afterFunc){
                afterFunc()
            }   
        })

    }
    function hidePatientFormLoading(afterFunc){
        var sprite =  $(".patient_form .loading_sprite")
        sprite.fadeOut(function(){
            if(afterFunc){
                afterFunc()
            }
        })
    }
    function hidePatientForm(afterFunc){
        $(".patient_form >:not(.loading_sprite)").fadeOut(300).promise().done(function(){
            if(afterFunc){
                afterFunc()
            }
        });
    }
    function showPatientForm(afterFunc){
        $(".patient_form >:not(.loading_sprite)").fadeIn(300).promise().done(function(){
            if(afterFunc){
                afterFunc()
            }
        });
    }

    function displayAddPatient(){
        hideMessage()
        hidePatientForm(function(){
            hidePatientFormLoading(function(){
                var form = $(".patient_form")
                form[0].reset()
                form.find(".errors").remove()
                form.find("h3").html("Add Patient")

                $(".edit_patient_link, .delete_patient_link").css("opacity",0.0).show()
                $(".edit_patient_link, .delete_patient_link").animate({"opacity":0.99}, 300)
                //$(".cancel_patient_link").hide()
                $(".patient_form .cancel_button").hide()
                $(".patient_row").removeClass("editing")
                $(".patient_appointments_wrapper > *").fadeOut(function(){
                    $(this).remove()
                })
                showPatientForm()
            })        
        })
    }
    function deletePatient(pk){
        $(".edit_patient_link, .delete_patient_link").fadeOut()
        $(".loading_sprite span").html("Deleting Patient Record")
        hideMessage()
        hidePatientForm(function(){
            showPatientFormLoading(function(){
                $.post(URLS['delete_patient'].replace(URLS_PK_PLACE_HOLDER, pk),{},function(data){
                    if(data.success){
                        $(".patient_row[data-pk="+data.patient.pk+"]").slideUp(function(){
                            $(this).remove()
                            $("#id_patient option[value='"+data.patient.pk+"']").remove()
                            $(".appointments_form").change()
                        })
                        hidePatientFormLoading(function(){
                            $(".edit_patient_link, .delete_patient_link").css("opacity",0.0).show()
                            $(".edit_patient_link, .delete_patient_link").animate({"opacity":0.99}, 300)
                            showPatientForm()
                            setMessage("Successfully deleted patient record!", "success")   
                        });
                    }else{
                        hidePatientFormLoading(function(){
                            $(".edit_patient_link, .delete_patient_link").css("opacity",0.0).show()
                            $(".edit_patient_link, .delete_patient_link").animate({"opacity":0.99}, 300)
                            showPatientForm()
                            setMessage("Unable to delete patient record!", "error")   
                        });
                    }
                }).error(function(res){
                    hidePatientFormLoading(function(){
                        $(".edit_patient_link, .delete_patient_link").css("opacity",0.0).show()
                        $(".edit_patient_link, .delete_patient_link").animate({"opacity":0.99}, 300)
                        showPatientForm()
                        setMessage("Unable to delete patient record!", "error")   
                    });
                })
            })        
        });
    }
    function loadPatient(pk){
        $(".loading_sprite span").html("Loading Patient Data")
        $(".edit_patient_link, .delete_patient_link").fadeOut()
        $(".patient_row[data-pk="+pk+"]").addClass("editing")   
        hideMessage()
        hidePatientForm(function(){
            showPatientFormLoading(function(){
                $.get(URLS['patient_details'].replace(URLS_PK_PLACE_HOLDER, pk), function(res){
                    if(res.success){
                        editPatient(res)
                    }else{
                        displayAddPatient()
                    }
                }).error(function(evt){
                    displayAddPatient()
                });
            })
        })   
        
    }
    function updatePatientForm(data){
        var form = $(".patient_form")
        form[0].reset()
        form.find(".errors").remove()
        $(".patient_form input[name=username]").val(data.username)
        $(".patient_form input[name=email]").val(data.email)
        $(".patient_form input[name=first_name]").val(data.first_name)
        $(".patient_form input[name=last_name]").val(data.last_name)
        $(".patient_form input[name=gender]").val(data.gender)
        $(".patient_form input[name=address]").val(data.address)
        $(".patient_form input[name=address2]").val(data.address2)
        $(".patient_form input[name=city]").val(data.city)
        $(".patient_form select[name=state]").val(data.state)
        $(".patient_form select[name=birthday_year]").val(data.birthday.year)
        $(".patient_form select[name=birthday_month]").val(data.birthday.month)
        $(".patient_form select[name=birthday_day]").val(data.birthday.date)
        $(".patient_form input[name=zipcode]").val(data.zipcode)
        $(".patient_form input[name=phone]").val(data.phone)
    }
    function editPatient(evt){
        var form = $(".patient_form")
        form.find("h3").html("Edit Patient")
        $(".patient_form .cancel_button").show()
        updatePatientForm(evt)
        $(".patient_appointments_wrapper").html(evt.appointments_html).find("*").hide().fadeIn()
        hidePatientFormLoading(function(){
            showPatientForm()    
        })
    }
    $('.loading_sprite').each(function(){
        var self = $(this);
        (function animate(){
            var fps = 9
            var pos = parseInt(self.css("background-position-x").slice(0,-1))
            pos += 100
            self.css("background-position", pos+"%")
            setTimeout(animate, 1000/fps)
        })()
    });
    $(".edit_patient_link").live('click', function(){
        loadPatient($(this).parent().data("pk"))
    });
    $(".delete_patient_link").live('click', function(){

        deletePatient($(this).parent().data("pk"))
    });
    $(".patient_form .cancel_button").click(function(){
        displayAddPatient()
        return false
    });
    $(".patient_form").submit(function(){
        var self = $(this)
        var action = self.attr("action")
        var editing = $(".patient_row.editing")
        self.find(".errors").remove()
        if(editing.length){
            var pk = editing.data("pk")
            action = action.replace(URLS_PK_PLACE_HOLDER, pk)
        }
        var data = self.serialize()
        self.find("input, select, button").attr('disabled', 'disabled')
        $(".loading_sprite span").html("Saving Patient Data")

        hideMessage()
        hidePatientForm(function(){
            showPatientFormLoading(function(){
                $.post(action, data, function(res){
                    if(res.success){
                        var data = res.patient
                        updatePatientForm(data) //update form fields

                        var display_name = data.username
                        var full_name = $.trim(data.first_name+" "+data.last_name)
                        if(full_name){
                            display_name = full_name
                        }
                        //if(full_name){
                        //    display_name += " ("+full_name+")"
                        //}

                        var row = $(".patient_row[data-pk="+data.pk+"]")
                        if(row.length){
                            row.find(".patient_name").html(display_name).attr("title", "User: "+data.username)
                            $("#id_patient option[value='"+data.pk+"']").html(data.username)
                        }else{
                            var row = $(".patient_row_template .patient_row").clone()                        
                            row.find(".patient_name").html(display_name).attr("title", data.username)
                            $(".patients_list").prepend(row)
                            row.hide()
                            row.slideDown()
                            row.attr("data-pk", data.pk)
                            $("#id_patient").append("<option value='"+data.pk+"'>"+data.username+"</option>")
                            if($("#id_patient").css("visibility") == "visible"){
                                $("#id_patient").val(data.pk)
                            }
                            $(".appointments_form").change()
                        }
                        if(editing.length){
                            setMessage("Successfully edited patient record!", "success")   
                        }else{
                            setMessage("Successfully created patient record!", "success")   
                        }
                    }else{
                        var errors = res.errors
                        for(var key in errors){
                            error = errors[key]
                            var parent = null
                            if(key == "birthday"){
                                parent = $(".patient_form [name=birthday_year]").parent()
                            }else{
                                parent = $(".patient_form [name="+key+"]").parent()
                            }
                            parent.append('<div class="errors" title="'+error+'"></div>')
                        }

                        if(editing.length){
                            setMessage("Unable to edit patient record!", "error")   
                        }else{
                            setMessage("Unable to create patient record!", "error")   
                        }
                    }
                    self.find("input, select, button").attr('disabled', null)
                    hidePatientFormLoading(function(){
                        showPatientForm()    
                    })
                }).error(function(res){
                    self.find("input, select, button").attr('disabled', null)

                    if(editing.length){
                        setMessage("Unable to edit patient record!", ["error"])   
                    }else{
                        setMessage("Unable to create patient record!", ["error"])   
                    }
                    hidePatientFormLoading(function(){
                        showPatientForm()    
                    })
                })
            })
        })
        return false
    })
})