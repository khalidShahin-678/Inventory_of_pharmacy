package com.khalid.pharmacy.common;

import java.util.List;

/**
 * سطر واحد أو أكتر في الفاتورة فيه مشكلة، فالعملية كلها اتلغت.
 * الرسالة بترجع للفرونت بموقع كل سطر بايظ، عشان يعرف يعلّم أنهي صنف.
 */
public class MovementRejectedException extends RuntimeException {

    private final List<RecordProblem> problems;

    public MovementRejectedException(String message, List<RecordProblem> problems) {
        super(message);
        this.problems = List.copyOf(problems);
    }

    public List<RecordProblem> getProblems() {
        return problems;
    }
}
