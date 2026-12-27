package com.example.commerce.security;

import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import com.example.commerce.config.KindNestUserDetails;

@Component
public class JwtStompChannelInterceptor implements ChannelInterceptor {

    private final JwtService jwtService;
    private final KindNestUserDetailsService userDetailsService;

    public JwtStompChannelInterceptor(
            JwtService jwtService,
            KindNestUserDetailsService userDetailsService
    ) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        MessageHeaderAccessor mutableAccessor =
                MessageHeaderAccessor.getMutableAccessor(message);
        if (!(mutableAccessor instanceof StompHeaderAccessor accessor)
                || accessor.getCommand() != StompCommand.CONNECT) {
            return message;
        }

        String authorization = accessor.getFirstNativeHeader("Authorization");
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            throw new BadCredentialsException("A bearer token is required for messaging.");
        }

        String token = authorization.substring(7).trim();
        String username = jwtService.extractUsername(token);
        UserDetails userDetails = userDetailsService.loadUserByUsername(username);
        if (!jwtService.isTokenValid(token, userDetails)
                || !(userDetails instanceof KindNestUserDetails account)) {
            throw new BadCredentialsException("The messaging access token is invalid.");
        }

        String tokenUserId = jwtService.extractUserId(token);
        if (tokenUserId == null || !tokenUserId.equals(account.getUserId())) {
            throw new BadCredentialsException("The messaging account ID is invalid.");
        }

        accessor.setUser(new UsernamePasswordAuthenticationToken(
                account.getUserId(),
                null,
                account.getAuthorities()
        ));
        return MessageBuilder.createMessage(
                message.getPayload(),
                accessor.getMessageHeaders()
        );
    }
}
