package com.example.commerce.repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.commerce.entity.Donation;
import com.example.commerce.enums.PaymentStatus;

public interface DonationRepository extends JpaRepository<Donation,UUID> {

	List<Donation> findByDonor_Id(UUID donorId);

	List<Donation> findByNeed_Id(UUID needId);
	
	
	@Query("SELECT d FROM Donation d WHERE d.need.id = :needId AND d.paymentStatus = :success")
	List<Donation> findByNeed_IdAndPaymentStatus(@Param("needId") UUID needId,@Param("success") PaymentStatus success);

	@Query("SELECT SUM(d.amount) FROM Donation d WHERE d.need.id = :needId AND d.paymentStatus = :success")
	BigDecimal sumSuccessfulDonationsByNeed(@Param("needId")UUID needId,@Param("success") PaymentStatus success);

	@Query("SELECT COALESCE(SUM(d.amount), 0) FROM Donation d WHERE d.donor.id = :donorId AND d.paymentStatus = :success")
	BigDecimal sumSuccessfulDonationsByDonor(@Param("donorId") UUID donorId, @Param("success") PaymentStatus success);

}
