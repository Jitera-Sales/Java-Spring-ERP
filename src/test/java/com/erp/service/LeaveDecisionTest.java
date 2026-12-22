package com.erp.service;

import com.erp.entity.Employee;
import com.erp.entity.EmployeeLeave;
import com.erp.repository.EmployeeLeaveRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LeaveDecisionTest {
    @Mock EmployeeLeaveRepository repository;
    @InjectMocks EmployeeLeaveService service;

    @Test
    void savesCommentAndRejectsSecondDecision() {
        EmployeeLeave leave = new EmployeeLeave();
        leave.setEmployee(mock(Employee.class));
        leave.setStatus(EmployeeLeave.LeaveStatus.PENDING);
        when(repository.findForUpdateById(1L)).thenReturn(Optional.of(leave));
        when(repository.save(leave)).thenReturn(leave);
        var result = service.updateLeaveStatus(1L, "APPROVED", "確認済");
        assertEquals("確認済", result.getApprovalComment());
        assertEquals("APPROVED", result.getStatus());
        var error = assertThrows(ResponseStatusException.class,
                () -> service.updateLeaveStatus(1L, "REJECTED", null));
        assertEquals(409, error.getStatusCode().value());
        verify(repository).save(leave);
    }

    @Test
    void rejectsInvalidDecisionBeforeLocking() {
        assertThrows(ResponseStatusException.class,
                () -> service.updateLeaveStatus(1L, "PENDING", null));
        assertThrows(ResponseStatusException.class,
                () -> service.updateLeaveStatus(1L, "APPROVED", "a".repeat(501)));
        verifyNoInteractions(repository);
    }
}
