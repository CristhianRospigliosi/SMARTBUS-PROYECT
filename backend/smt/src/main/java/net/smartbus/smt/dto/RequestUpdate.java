package net.smartbus.smt.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor 
@NoArgsConstructor 
public class RequestUpdate {
    
    String id;
    String field;
    String value;

}
