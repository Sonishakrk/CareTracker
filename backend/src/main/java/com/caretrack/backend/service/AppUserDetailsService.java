package com.caretrack.backend.service;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.caretrack.backend.repository.UserAccountRepository;

@Service
public class AppUserDetailsService implements UserDetailsService {
    private final UserAccountRepository repository;

    public AppUserDetailsService(UserAccountRepository repository) {
        this.repository = repository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        var account = repository.findByEmailIgnoreCase(username)
            .orElseThrow(() -> new UsernameNotFoundException("Invalid credentials"));

        return User.builder()
            .username(account.getEmail())
            .password(account.getPasswordHash())
            .roles(account.getRole())
            .build();
    }
}
