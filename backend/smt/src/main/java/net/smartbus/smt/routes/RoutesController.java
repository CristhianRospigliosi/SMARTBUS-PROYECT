package net.smartbus.smt.routes;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController 
@RequestMapping ("api/v2")
@CrossOrigin(origins="http://localhost:3000")
public class RoutesController {

}
