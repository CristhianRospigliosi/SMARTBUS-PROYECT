package net.smartbus.smt.persona;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.beans.factory.annotation.Autowired;

@RestController 
@RequestMapping("/api/v1")
@CrossOrigin(origins = "http://localhost:3000")
public class PersonaController {
    @Autowired
    private PersonaRepository personaRepository;
}
