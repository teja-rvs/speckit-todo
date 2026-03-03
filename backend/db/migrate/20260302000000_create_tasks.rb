class CreateTasks < ActiveRecord::Migration[7.1]
  def change
    create_table :tasks do |t|
      t.string :title, null: false, limit: 500
      t.boolean :completed, null: false, default: false

      t.timestamps
    end

    add_index :tasks, %i[completed created_at], name: 'index_tasks_on_completed_and_created_at'

    reversible do |dir|
      dir.up do
        execute <<~SQL.squish
          ALTER TABLE tasks ADD CONSTRAINT chk_tasks_title_not_empty CHECK (length(title) > 0);
        SQL
      end
      dir.down do
        execute <<~SQL.squish
          ALTER TABLE tasks DROP CONSTRAINT IF EXISTS chk_tasks_title_not_empty;
        SQL
      end
    end
  end
end
