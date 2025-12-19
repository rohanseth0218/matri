-- Seed data for Matri - Indian Recipe Cost Management App

-- Insert Ingredients
INSERT INTO ingredients (name, unit, quantity, cost) VALUES
('Plain Yogurt', 'g', 1000, 80),
('Basmati Rice', 'g', 1000, 120),
('Green Chili', 'number', 10, 20),
('Ginger', 'g', 100, 30),
('Cilantro', 'g', 100, 15),
('Cumin Powder', 'g', 100, 60),
('Black Salt', 'g', 100, 40),
('Chat Masala', 'g', 100, 80),
('Ghee', 'g', 500, 350),
('Turmeric', 'g', 100, 50),
('Red Chili Powder', 'g', 100, 70),
('Garam Masala', 'g', 100, 90),
('Toor Dal', 'g', 1000, 150),
('Onion', 'g', 1000, 40),
('Tomato', 'g', 1000, 50),
('Atta (Wheat Flour)', 'g', 1000, 45),
('Cumin Seeds', 'g', 100, 50),
('Mustard Seeds', 'g', 100, 60),
('Curry Leaves', 'g', 100, 30),
('Salt', 'g', 1000, 20),
('Water', 'ml', 1000, 0);

-- Insert Recipes using DO block for variable handling
DO $$
DECLARE
    recipe_chaas_id UUID;
    recipe_pulao_id UUID;
    recipe_dal_id UUID;
    recipe_roti_id UUID;
    recipe_jeera_rice_id UUID;
    recipe_raita_id UUID;
    ing_yogurt_id UUID;
    ing_water_id UUID;
    ing_green_chili_id UUID;
    ing_ginger_id UUID;
    ing_cilantro_id UUID;
    ing_cumin_powder_id UUID;
    ing_black_salt_id UUID;
    ing_salt_id UUID;
    ing_chat_masala_id UUID;
    ing_basmati_rice_id UUID;
    ing_onion_id UUID;
    ing_tomato_id UUID;
    ing_ghee_id UUID;
    ing_turmeric_id UUID;
    ing_red_chili_id UUID;
    ing_garam_masala_id UUID;
    ing_toor_dal_id UUID;
    ing_cumin_seeds_id UUID;
    ing_mustard_seeds_id UUID;
    ing_curry_leaves_id UUID;
    ing_atta_id UUID;
BEGIN
    -- Get ingredient IDs
    SELECT id INTO ing_yogurt_id FROM ingredients WHERE name = 'Plain Yogurt';
    SELECT id INTO ing_water_id FROM ingredients WHERE name = 'Water';
    SELECT id INTO ing_green_chili_id FROM ingredients WHERE name = 'Green Chili';
    SELECT id INTO ing_ginger_id FROM ingredients WHERE name = 'Ginger';
    SELECT id INTO ing_cilantro_id FROM ingredients WHERE name = 'Cilantro';
    SELECT id INTO ing_cumin_powder_id FROM ingredients WHERE name = 'Cumin Powder';
    SELECT id INTO ing_black_salt_id FROM ingredients WHERE name = 'Black Salt';
    SELECT id INTO ing_salt_id FROM ingredients WHERE name = 'Salt';
    SELECT id INTO ing_chat_masala_id FROM ingredients WHERE name = 'Chat Masala';
    SELECT id INTO ing_basmati_rice_id FROM ingredients WHERE name = 'Basmati Rice';
    SELECT id INTO ing_onion_id FROM ingredients WHERE name = 'Onion';
    SELECT id INTO ing_tomato_id FROM ingredients WHERE name = 'Tomato';
    SELECT id INTO ing_ghee_id FROM ingredients WHERE name = 'Ghee';
    SELECT id INTO ing_turmeric_id FROM ingredients WHERE name = 'Turmeric';
    SELECT id INTO ing_red_chili_id FROM ingredients WHERE name = 'Red Chili Powder';
    SELECT id INTO ing_garam_masala_id FROM ingredients WHERE name = 'Garam Masala';
    SELECT id INTO ing_toor_dal_id FROM ingredients WHERE name = 'Toor Dal';
    SELECT id INTO ing_cumin_seeds_id FROM ingredients WHERE name = 'Cumin Seeds';
    SELECT id INTO ing_mustard_seeds_id FROM ingredients WHERE name = 'Mustard Seeds';
    SELECT id INTO ing_curry_leaves_id FROM ingredients WHERE name = 'Curry Leaves';
    SELECT id INTO ing_atta_id FROM ingredients WHERE name = 'Atta (Wheat Flour)';

    -- Insert Chaas recipe
    INSERT INTO recipes (name, category, prep_time_minutes, source, output_quantity, output_unit) VALUES
    ('Chaas (Buttermilk)', 'drink', 10, 'Traditional', 500, 'ml')
    RETURNING id INTO recipe_chaas_id;

    -- Insert Chaas ingredients
    INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES
    (recipe_chaas_id, ing_yogurt_id, 240, 'g'),
    (recipe_chaas_id, ing_water_id, 480, 'ml'),
    (recipe_chaas_id, ing_green_chili_id, 1, 'number'),
    (recipe_chaas_id, ing_ginger_id, 12, 'g'),
    (recipe_chaas_id, ing_cilantro_id, 15, 'g'),
    (recipe_chaas_id, ing_cumin_powder_id, 2, 'g'),
    (recipe_chaas_id, ing_black_salt_id, 2, 'g'),
    (recipe_chaas_id, ing_salt_id, 1, 'g'),
    (recipe_chaas_id, ing_chat_masala_id, 1, 'g');

    -- Insert Chaas steps
    INSERT INTO recipe_steps (recipe_id, step_number, instruction) VALUES
    (recipe_chaas_id, 1, 'Take plain yogurt in a mixing bowl'),
    (recipe_chaas_id, 2, 'Add cold water and whisk until smooth'),
    (recipe_chaas_id, 3, 'Add chopped green chili, grated ginger, and cilantro'),
    (recipe_chaas_id, 4, 'Add cumin powder, black salt, salt, and chat masala'),
    (recipe_chaas_id, 5, 'Mix well and serve chilled');

    -- Insert Veg Pulao recipe
    INSERT INTO recipes (name, category, prep_time_minutes, source, output_quantity, output_unit) VALUES
    ('Veg Pulao', 'main', 30, 'Traditional', 600, 'g')
    RETURNING id INTO recipe_pulao_id;

    INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES
    (recipe_pulao_id, ing_basmati_rice_id, 200, 'g'),
    (recipe_pulao_id, ing_onion_id, 100, 'g'),
    (recipe_pulao_id, ing_tomato_id, 100, 'g'),
    (recipe_pulao_id, ing_ghee_id, 30, 'g'),
    (recipe_pulao_id, ing_cumin_seeds_id, 5, 'g'),
    (recipe_pulao_id, ing_turmeric_id, 2, 'g'),
    (recipe_pulao_id, ing_salt_id, 5, 'g'),
    (recipe_pulao_id, ing_water_id, 400, 'ml');

    INSERT INTO recipe_steps (recipe_id, step_number, instruction) VALUES
    (recipe_pulao_id, 1, 'Wash and soak basmati rice for 30 minutes'),
    (recipe_pulao_id, 2, 'Heat ghee in a pan, add cumin seeds'),
    (recipe_pulao_id, 3, 'Add sliced onions and sauté until golden'),
    (recipe_pulao_id, 4, 'Add chopped tomatoes and cook until soft'),
    (recipe_pulao_id, 5, 'Add turmeric, salt, and drained rice'),
    (recipe_pulao_id, 6, 'Add water and cook until rice is done');

    -- Insert Dal Tadka recipe
    INSERT INTO recipes (name, category, prep_time_minutes, source, output_quantity, output_unit) VALUES
    ('Dal Tadka', 'main', 25, 'Traditional', 500, 'g')
    RETURNING id INTO recipe_dal_id;

    INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES
    (recipe_dal_id, ing_toor_dal_id, 100, 'g'),
    (recipe_dal_id, ing_onion_id, 50, 'g'),
    (recipe_dal_id, ing_tomato_id, 50, 'g'),
    (recipe_dal_id, ing_ghee_id, 20, 'g'),
    (recipe_dal_id, ing_cumin_seeds_id, 3, 'g'),
    (recipe_dal_id, ing_mustard_seeds_id, 3, 'g'),
    (recipe_dal_id, ing_curry_leaves_id, 5, 'g'),
    (recipe_dal_id, ing_turmeric_id, 2, 'g'),
    (recipe_dal_id, ing_red_chili_id, 2, 'g'),
    (recipe_dal_id, ing_salt_id, 3, 'g'),
    (recipe_dal_id, ing_water_id, 300, 'ml');

    INSERT INTO recipe_steps (recipe_id, step_number, instruction) VALUES
    (recipe_dal_id, 1, 'Pressure cook toor dal until soft'),
    (recipe_dal_id, 2, 'Heat ghee in a pan, add cumin and mustard seeds'),
    (recipe_dal_id, 3, 'Add curry leaves, chopped onions, and sauté'),
    (recipe_dal_id, 4, 'Add tomatoes and cook until soft'),
    (recipe_dal_id, 5, 'Add turmeric, red chili powder, and salt'),
    (recipe_dal_id, 6, 'Add cooked dal and simmer for 5 minutes');

    -- Insert Roti recipe
    INSERT INTO recipes (name, category, prep_time_minutes, source, output_quantity, output_unit) VALUES
    ('Roti', 'bread', 20, 'Traditional', 4, 'number')
    RETURNING id INTO recipe_roti_id;

    INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES
    (recipe_roti_id, ing_atta_id, 200, 'g'),
    (recipe_roti_id, ing_water_id, 100, 'ml'),
    (recipe_roti_id, ing_ghee_id, 10, 'g');

    INSERT INTO recipe_steps (recipe_id, step_number, instruction) VALUES
    (recipe_roti_id, 1, 'Mix atta with water to make soft dough'),
    (recipe_roti_id, 2, 'Rest dough for 15 minutes'),
    (recipe_roti_id, 3, 'Divide into 4 equal portions'),
    (recipe_roti_id, 4, 'Roll each portion into a circle'),
    (recipe_roti_id, 5, 'Cook on tawa until golden spots appear'),
    (recipe_roti_id, 6, 'Apply ghee and serve hot');

    -- Insert Jeera Rice recipe
    INSERT INTO recipes (name, category, prep_time_minutes, source, output_quantity, output_unit) VALUES
    ('Jeera Rice', 'main', 20, 'Traditional', 400, 'g')
    RETURNING id INTO recipe_jeera_rice_id;

    INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES
    (recipe_jeera_rice_id, ing_basmati_rice_id, 150, 'g'),
    (recipe_jeera_rice_id, ing_cumin_seeds_id, 5, 'g'),
    (recipe_jeera_rice_id, ing_ghee_id, 15, 'g'),
    (recipe_jeera_rice_id, ing_salt_id, 3, 'g'),
    (recipe_jeera_rice_id, ing_water_id, 300, 'ml');

    INSERT INTO recipe_steps (recipe_id, step_number, instruction) VALUES
    (recipe_jeera_rice_id, 1, 'Wash and soak basmati rice for 30 minutes'),
    (recipe_jeera_rice_id, 2, 'Heat ghee in a pan, add cumin seeds'),
    (recipe_jeera_rice_id, 3, 'Add drained rice and sauté for 2 minutes'),
    (recipe_jeera_rice_id, 4, 'Add water and salt, cook until done');

    -- Insert Raita recipe
    INSERT INTO recipes (name, category, prep_time_minutes, source, output_quantity, output_unit) VALUES
    ('Raita', 'side', 10, 'Traditional', 300, 'g')
    RETURNING id INTO recipe_raita_id;

    INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES
    (recipe_raita_id, ing_yogurt_id, 200, 'g'),
    (recipe_raita_id, ing_onion_id, 50, 'g'),
    (recipe_raita_id, ing_cumin_powder_id, 2, 'g'),
    (recipe_raita_id, ing_salt_id, 2, 'g'),
    (recipe_raita_id, ing_red_chili_id, 1, 'g');

    INSERT INTO recipe_steps (recipe_id, step_number, instruction) VALUES
    (recipe_raita_id, 1, 'Whisk yogurt until smooth'),
    (recipe_raita_id, 2, 'Add finely chopped onions'),
    (recipe_raita_id, 3, 'Add cumin powder, salt, and red chili powder'),
    (recipe_raita_id, 4, 'Mix well and serve chilled');

    -- Insert Thalis
    INSERT INTO thalis (name, recipe_id) VALUES
    ('Gujarati Thali', recipe_chaas_id),
    ('Gujarati Thali', recipe_dal_id),
    ('Gujarati Thali', recipe_roti_id),
    ('Gujarati Thali', recipe_jeera_rice_id),
    ('Gujarati Thali', recipe_raita_id),
    ('Quick Lunch', recipe_pulao_id),
    ('Quick Lunch', recipe_raita_id);
END $$;

