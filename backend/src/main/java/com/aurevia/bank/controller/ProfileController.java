package com.aurevia.bank.controller;

import com.aurevia.bank.dto.ProfileResponse;
import com.aurevia.bank.entity.BankUser;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    @GetMapping
    public ProfileResponse profile(@AuthenticationPrincipal BankUser user) {
        return ProfileResponse.from(user);
    }
}
