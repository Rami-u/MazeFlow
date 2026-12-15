package edu.mazeflow.api;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ApiTest {
    @Autowired MockMvc mvc;

    @Test void solverAndComparisonHaveTheExpectedShape() throws Exception {
        mvc.perform(post("/api/solve").contentType("application/json").content("""
            {"grid":["S.E"],"algorithm":"DFS","storage":"ARRAY"}
            """)).andExpect(status().isOk()).andExpect(jsonPath("$.solved").value(true))
                .andExpect(jsonPath("$.steps[0].action").value("PUSH"))
                .andExpect(jsonPath("$.path[2].col").value(2));
        mvc.perform(post("/api/compare").contentType("application/json").content("""
            {"grid":["S.E"]}
            """)).andExpect(status().isOk()).andExpect(jsonPath("$.results.length()").value(2))
                .andExpect(jsonPath("$.results[0].storage").value("LINKED"))
                .andExpect(jsonPath("$.results[1].storage").value("ARRAY"))
                .andExpect(jsonPath("$.results[0].pathLength").value(3))
                .andExpect(jsonPath("$.results[1].pathLength").value(3));
        mvc.perform(get("/api/generate?rows=20&cols=25&seed=1")).andExpect(status().isOk())
                .andExpect(jsonPath("$.grid.length()").value(20));
    }

    @Test void invalidInputsReturnReadableErrors() throws Exception {
        for (String input : new String[]{"{}", "null", "not JSON", """
                {"grid":["S#E"],"algorithm":"DFS","storage":"INVALID"}
                """, """
                {"grid":["S#E"],"algorithm":"INVALID","storage":"ARRAY"}
                """}) {
            mvc.perform(post("/api/solve").contentType("application/json").content(input))
                    .andExpect(status().isBadRequest()).andExpect(jsonPath("$.error").isString());
        }
        mvc.perform(get("/api/generate?rows=51")).andExpect(status().isBadRequest());
    }
}
