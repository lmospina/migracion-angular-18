cha_registro',
                'bodega',
                'estado_codigo',
                'prioridad',
                'archivo',
                'usuario_id',
            );

            let baseServicio = this.knex(
                'esm_registro_pqrs_servicio_al_cliente',
            ).select(