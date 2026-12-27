package com.example.commerce.config;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.example.commerce.enums.LoginRole;

public class KindNestUserDetails implements UserDetails {

    private final String userId;
    private final String email;
    private final String passwordHash;
    private final LoginRole role;
    private final boolean enabled;

    public KindNestUserDetails(
            String userId,
            String email,
            String passwordHash,
            LoginRole role
    ) {
        this(userId, email, passwordHash, role, true);
    }

    public KindNestUserDetails(
            String userId,
            String email,
            String passwordHash,
            LoginRole role,
            boolean enabled
    ) {
        this.userId = userId;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
        this.enabled = enabled;
    }

    public KindNestUserDetails(
            int userId,
            String email,
            String passwordHash,
            LoginRole role,
            boolean enabled
    ) {
        this(Integer.toString(userId), email, passwordHash, role, enabled);
    }

    public KindNestUserDetails(
            UUID userId,
            String email,
            String passwordHash,
            LoginRole role
    ) {
        this(userId.toString(), email, passwordHash, role, true);
    }

    @Override
    public Collection<? extends GrantedAuthority>
    getAuthorities() {
        return List.of(
                new SimpleGrantedAuthority(
                        "ROLE_" + role.name()
                )
        );
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        /*
         * The role prefix allows the authentication service
         * to know which table must be searched.
         */
        return role.name() + ":" + email;
    }

    public String getUserId() {
        return userId;
    }

    public String getEmail() {
        return email;
    }

    public LoginRole getRole() {
        return role;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return enabled;
    }
}


