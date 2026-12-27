package com.example.commerce.service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.example.commerce.dto.OrphanageAddressRequest;
import com.example.commerce.dto.OrphanageAddressResponse;
import com.example.commerce.entity.OrphanageAddress;
import com.example.commerce.entity.OrphanageProfile;
import com.example.commerce.repository.OrphanageAddressRepository;
import com.example.commerce.repository.OrphanageProfileRepository;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class OrphanageAddressService {

    private final OrphanageAddressRepository addressRepository;
    private final OrphanageProfileRepository profileRepository;

    public OrphanageAddressService(
            OrphanageAddressRepository addressRepository,
            OrphanageProfileRepository profileRepository) {

        this.addressRepository = addressRepository;
        this.profileRepository = profileRepository;
    }

    // =========================================================
    // CREATE ADDRESS USING REGISTRATION ID
    // =========================================================

    public String create(
            UUID registrationId,
            OrphanageAddressRequest request) {

        // 1. Find profile using registrationId
        OrphanageProfile profile =
                profileRepository
                        .findByRegistration_Id(registrationId);

        // 2. Create address
        OrphanageAddress address = new OrphanageAddress();

        // 3. Attach address to profile
        address.setProfile(profile);

        address.setAddressType(request.getAddressType());
        address.setAddressLine1(request.getAddressLine1());
        address.setAddressLine2(request.getAddressLine2());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setCountry(request.getCountry());
        address.setPostalCode(request.getPostalCode());
        address.setLatitude(request.getLatitude());
        address.setLongitude(request.getLongitude());

        // 4. Save
        addressRepository.save(address);

        return "it is the created";
    }

    // =========================================================
    // GET ADDRESS BY ADDRESS ID
    // =========================================================

    @Transactional
    public OrphanageAddressResponse getById(UUID id) {

        OrphanageAddress address = findOrThrow(id);

        return toResponse(address);
    }

    // =========================================================
    // GET ALL ADDRESSES OF AN ORPHANAGE
    // =========================================================

    @Transactional
    public List<OrphanageAddressResponse> getByRegistrationId(
            UUID registrationId) {

        // 1. Find profile using registrationId
        OrphanageProfile profile =
                profileRepository
                        .findByRegistration_Id(registrationId);

        // 2. Find addresses using profileId
        List<OrphanageAddress> addresses =
                addressRepository.findByProfile_Id(profile.getId());

        List<OrphanageAddressResponse> responses =
                new ArrayList<>();

        for (OrphanageAddress address : addresses) {
            OrphanageAddressResponse response =
                    toResponse(address);

            responses.add(response);
        }

        return responses;
    }

    // =========================================================
    // UPDATE ADDRESS
    // =========================================================

    public OrphanageAddressResponse update(
            UUID registrationId,
            UUID addressId,
            OrphanageAddressRequest request) {

        // 1. Find profile using registrationId
        OrphanageProfile profile =
                profileRepository
                        .findByRegistration_Id(registrationId);

        // 2. Find address
        OrphanageAddress address = findOrThrow(addressId);

        // 3. Security/ownership check
        if (!address.getProfile().getId()
                .equals(profile.getId())) {

            throw new IllegalArgumentException(
                    "Address does not belong to this orphanage");
        }

        // 4. Update address
        address.setAddressType(request.getAddressType());
        address.setAddressLine1(request.getAddressLine1());
        address.setAddressLine2(request.getAddressLine2());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setCountry(request.getCountry());
        address.setPostalCode(request.getPostalCode());
        address.setLatitude(request.getLatitude());
        address.setLongitude(request.getLongitude());

        // 5. Save
        OrphanageAddress updatedAddress =
                addressRepository.save(address);

        return toResponse(updatedAddress);
    }

    // =========================================================
    // DELETE ADDRESS
    // =========================================================

    public void delete(
            UUID registrationId,
            UUID addressId) {

        // 1. Find profile using registrationId
        OrphanageProfile profile =
                profileRepository
                        .findByRegistration_Id(registrationId);

        // 2. Find address
        OrphanageAddress address = findOrThrow(addressId);

        // 3. Make sure address belongs to this orphanage
        if (!address.getProfile().getId()
                .equals(profile.getId())) {

            throw new IllegalArgumentException(
                    "Address does not belong to this orphanage");
        }

        // 4. Delete
        addressRepository.delete(address);
    }

    // =========================================================
    // FIND ADDRESS
    // =========================================================

    private OrphanageAddress findOrThrow(UUID id) {

        return addressRepository
                .findById(id).orElse(null);
    }

    // =========================================================
    // ENTITY -> RESPONSE
    // =========================================================

    private OrphanageAddressResponse toResponse(
            OrphanageAddress address) {

        OrphanageAddressResponse response =
                new OrphanageAddressResponse();

        response.setId(address.getId());

        if (address.getProfile() != null) {
            response.setProfileId(
                    address.getProfile().getId());
        }

        response.setAddressType(
                address.getAddressType());

        response.setAddressLine1(
                address.getAddressLine1());

        response.setAddressLine2(
                address.getAddressLine2());

        response.setCity(
                address.getCity());

        response.setState(
                address.getState());

        response.setCountry(
                address.getCountry());

        response.setPostalCode(
                address.getPostalCode());

        response.setLatitude(
                address.getLatitude());

        response.setLongitude(
                address.getLongitude());

        return response;
    }
}