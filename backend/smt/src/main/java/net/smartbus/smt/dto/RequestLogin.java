package net.smartbus.smt.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data 
@AllArgsConstructor 
public class RequestLogin {
    String email;
    String password;
}
